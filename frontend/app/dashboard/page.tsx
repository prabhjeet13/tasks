'use client';
import axios from 'axios';
import React, { useEffect, useState } from 'react';
import toast from 'react-hot-toast';
import { useSelector } from 'react-redux';
import { RootState } from '../redux/store';
import { useForm } from "react-hook-form";
import { useRouter } from 'next/navigation';
import { useDispatch } from 'react-redux';
import { logout } from '../redux/slices/authSlice';
import {setToken} from "../redux/slices/authSlice";
interface TaskHookForm  {
  Id: number | null;
  TaskTitle: string;
  TaskDescription : string;
};

interface Task {
    Id: number;
    Title: string;
    Description: string;
    IsActive: number; 
    IsDeleted: number; 
    UserId: boolean; 
}


const Dashboard = () => {

    const api = axios.create({
      baseURL: "https://tasks-uebu.onrender.com/api/v1",
    });


    api.interceptors.request.use((config) => {
        const token = localStorage.getItem("access_token")?.replace(/"/g, '');
        if (token) {
            config.headers.Authorization = `Bearer ${token}`;
        }
        return config;
    });

    api.interceptors.response.use(
  (response) => response,
  async (error) => {
    const originalRequest = error.config;
    if (error.response?.status === 401 && !originalRequest._retry) {
      originalRequest._retry = true;
      try {
        const refresh_token = localStorage.getItem("refresh_token")?.replace(/"/g, '');
        const response = await axios.get("http://localhost:4000/api/v1/auth/reftoken", {
          headers: { Authorization: `Bearer ${refresh_token}` }
        });
        
        const new_access_token = response.data.access_token;
        localStorage.setItem("access_token", JSON.stringify(new_access_token));
        dispatch(setToken(new_access_token)); // Redux update

        originalRequest.headers.Authorization = `Bearer ${new_access_token}`;
        return api(originalRequest); // Retry original call
      } catch (err) {
        localStorage.clear();
        dispatch(logout());
        window.location.href = "/"; // Force Logout
        return Promise.reject(err);
      }
    }
    return Promise.reject(error);
  }
  );
      
      const [tasks, setTasks] = useState<Task[]>([]);
      const [taskcount, setTaskCount] = useState<number>(0);
      const [loading,setloading] = useState<boolean>(true);
      const [IsSave,setIsSave] = useState<boolean>(true);
      const [IsEdit,setIsEdit] = useState<boolean>(false);
      const [Title, setTitle] = useState<string>('');
      const [PageNo, setPageNo] = useState<number>(1);
      const [Offset, setOffset] = useState<number>(6);
      const [IsActive, setIsActive] = useState<string>('');
      const router = useRouter();
      const dispatch = useDispatch();

      const { register, handleSubmit, reset, formState: { errors },setValue } = useForm<TaskHookForm>({defaultValues : {Id : null,TaskTitle: '', TaskDescription: ''}});


      const fetchTasks = async () => {
            const toastId = toast.loading("fetching-tasks");
             try {
                const response = await api.post(`/tasks/get?PageNo=${PageNo}&Offset=${Offset}`,{
                    Title : Title,
                    status : IsActive
                })
                toast.success("tasks-fetch");
                toast.dismiss(toastId)
                setTasks(response.data.taskdata);
                setTaskCount(response.data.count);
                setloading(false);
             }catch(error)
             {   

                 toast.error((error as any).response?.data?.flag_message || "something went wrong");
                 toast.dismiss(toastId);
             }
      }

      const toggleTask = async (task:Task) => {
            const toastId = toast.loading("wait for task updation");
             try {
                const response = await api.patch(`/tasks/toggle/${task.Id}`,{
                   IsActive : task.IsActive ? 0 : 1
               });
               // task-updated
               setTasks((prev) => prev.map((ptk) => ptk.Id === task.Id ? response.data.taskData : ptk))

                toast.success("tasks-updated");
                toast.dismiss(toastId)
             }catch(error)
             {
                toast.error((error as any).response?.data?.flag_message || "something went wrong");
                 toast.dismiss(toastId);
             }
      }

      const deleteTask = async (task:Task) => {
            const toastId = toast.loading("wait for task deletion");
             try {
                const response = await api.delete(`/tasks/delete/${task.Id}`);
                // task-delete
                await fetchTasks();
                toast.success("tasks-delete");
                toast.dismiss(toastId)
             }catch(error)
             {
                toast.error((error as any).response?.data?.flag_message || "something went wrong");
                 toast.dismiss(toastId);
             }
      }
   
     const handleSubmitform = async (data:TaskHookForm) => {
            
            if(IsEdit && !IsSave)
            {
                // edit api
                const toastId = toast.loading("updating-task");
             try {
                const response = await api.put(`/tasks/edit/${data.Id}`,
                    {Title :  data.TaskTitle,Description : data.TaskDescription})
                
                setTasks((prev) => prev.map((ptk) => ptk.Id === data.Id ? response.data.taskdata : ptk))
                toast.success("tasks-updated");
                toast.dismiss(toastId)
              } catch(error)
              {
                 toast.error((error as any).response?.data?.flag_message || "something went wrong");
                 toast.dismiss(toastId);
              } 
              return;
            }

            if(IsSave && !IsEdit && data)
            {
                const toastId = toast.loading("creating-task");
                try {
                const response = await api.post(`/tasks/insert/`,
                    {Title :  data.TaskTitle,Description : data.TaskDescription})
                await fetchTasks();
                toast.success("tasks-created");
                toast.dismiss(toastId)
              } catch(error)
              {
                 toast.error((error as any).response?.data?.flag_message || "something went wrong");
                 toast.dismiss(toastId);
              } 
              return;
            }
     };



     const logouthandler = async () => {
        const toastId = toast.loading("logging-out"); 
        try {
            await api.get("/auth/logout");
            localStorage.removeItem("user");
            localStorage.removeItem("access_token");
            localStorage.removeItem("refresh_token");
            dispatch(logout());
            toast.success("logout-successful");
            toast.dismiss(toastId)
            router.replace("/");
         }catch(error)
         {      
                 toast.error((error as any).response?.data?.flag_message || "something went wrong");
                 toast.dismiss(toastId);
         }
     }
                    
      useEffect(() => {
        fetchTasks();
      },[PageNo,Offset])
    
    return (
        <div className="bg-blue-green min-h-screen  border-2 bg-slate-100 flex flex-col gap-24 relative">
           <div 
           onClick={logouthandler}
           className='text-white absolute right-20 top-1 bg-red-500 p-1 rounded-md cursor-pointer transition-all duration-200 hover:scale-90'>LOG - OUT</div>

           {!IsSave &&  IsEdit && (
                    <form onSubmit={handleSubmit(handleSubmitform)} className='bg-white rounded-md  md:flex-row flex flex-col gap-2 p-2 mt-12 w-[90%] mx-auto items-center justify-center'>
                        <div>
                            <input 
                            {...register("TaskTitle", { required: "Title is required" })} required
                            type = 'text' className='hover:border-1 bg-slate-100 hover:border-green-300 rounded-md p-2 m-2' placeholder='Title'/>
                        </div>
                        <div>
                            <input 
                             {...register("TaskDescription", { required: "Description is required" })} required
                            type = 'text' className='hover:border-1 hover:border-green-300 rounded-md bg-slate-100 p-2 m-2' placeholder='Description'/>
                        </div>
                        <div className='flex gap-2 items-center'>
                        <button type="submit" className='bg-blue-400 p-2 m-2 cursor-pointer rounded-md text-white transition-all duration-200 hover:scale-90'> Update - Task</button>
                        <p onClick={() => {setIsSave(true);  setValue("TaskTitle",""); setValue("TaskDescription",""); setIsEdit(false);}} className='p-2 m-2 rounded-md cursor-pointer bg-green-500 text-white transition-all duration-200 hover:scale-90'> cancel </p>
                        </div>
                   </form>
           )}      
           {IsSave && (
                    <form onSubmit={handleSubmit(handleSubmitform)} className='bg-white rounded-md md:flex-row flex flex-col gap-2 p-2 mt-12 w-[90%] mx-auto items-center justify-center'>
                        <div>
                            <input {...register("TaskTitle", { required: "Title is required" })} required type = 'text' className='hover:border-1 bg-slate-100 hover:border-blue-300 rounded-md p-2 m-2' placeholder='Title'/>
                        </div>
                        <div>
                            <input 
                            {...register("TaskDescription", { required: "Description is required" })} required
                            type = 'text' className='hover:border-1 hover:border-blue-300 rounded-md bg-slate-100 p-2 m-2' placeholder='Description'/>
                        </div>
                        <div className='flex gap-2 items-center'>
                        <button type="submit" className='bg-blue-400 p-2 m-2 cursor-pointer rounded-md text-white transition-all duration-200 hover:scale-90'> Save - Task</button>
                        <p onClick={() => setIsSave(false)} className='p-2 m-2 rounded-md cursor-pointer bg-green-500 text-white transition-all duration-200 hover:scale-90'> search mode</p>
                        </div>  
                   </form>
           )}
           {!IsSave && !IsEdit && (
                <div className='bg-white rounded-md md:flex-row flex flex-col gap-2 p-2 mt-12 w-[90%] mx-auto items-center justify-center'>   
                <div>
                    <input onChange={(e) => setTitle(e.target.value)}  value={Title} name='Title'  type = 'text' className='hover:border-1 bg-slate-100 hover:border-blue-300 rounded-md p-2 m-2' placeholder='Title'/>
                </div>
                <div>
                    <select onChange={(e) => setIsActive(e.target.value)} className='py-2 px-20 hover:border-1 hover:border-blue-300 rounded-md bg-slate-100 m-2'>
                          <option value={undefined}>Status</option>
                          <option value={"Active"}>Active</option>
                          <option value={"In-Active"}>In-Active</option>
                          <option value={undefined}>Both</option>
                    </select>
                </div>
                <div className='flex gap-2 items-center'>
                <div onClick={fetchTasks} className='bg-blue-400 p-2 m-2 cursor-pointer rounded-md text-white '> Search</div> 
                <p onClick={() => { setIsSave(true);} } className='p-2 m-2 rounded-md cursor-pointer bg-green-500 text-white transition-all duration-200 hover:scale-90'> back </p>
                </div>
                </div>
            )}
            {/* grid */}
            {loading && <div className='text-center border-2 w-[90%] mx-auto'>Loading....</div>}
            {!loading &&
               <div>
                 
                <div className="mb-3 flex flex-col sm:flex-row items-center justify-between  bg-white gap-4 w-[90%] mx-auto p-2 rounded-md border-slate-200">
                
                <div className="flex items-center gap-2 text-sm text-slate-600">
                    <span>Show</span>
                    <select 
                    className="border border-slate-300 rounded-lg px-10 py-2 outline-none focus:ring-2 focus:ring-blue-500 bg-white cursor-pointer"
                    onChange={(e) => {setOffset(Number(e.target.value));}} 
                    >
                    <option value="6">6</option>
                    <option value="12">12</option>
                    <option value="24">24</option>
                    </select>
                    <span>tasks</span>
                </div>

                 <div> Total {taskcount} Tasks Fetched !!! </div>

                <div className="flex items-center gap-2">
                    <button 
                    onClick={() => setPageNo(PageNo - 1)}
                    className={`p-2 border border-slate-300 rounded-lg hover:bg-slate-100 disabled:opacity-50 disabled:cursor-not-allowed transition-colors ${PageNo === 1 ? "invisible" : "visible" }`}
                    >
                    <span className="text-lg">←</span>
                    </button>

                    <div className="flex gap-1">
                    <button className="w-10 h-10 rounded-lg bg-blue-600 text-white font-bold">{PageNo}</button>
                    </div>

                    <button 
                    onClick={() => setPageNo(PageNo + 1)}
                    className="p-2 border border-slate-300 rounded-lg hover:bg-slate-100 disabled:opacity-50 transition-colors"
                    >
                    <span className="text-lg">→</span>
                    </button>
                </div>

                </div> 


                <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6 p-6 w-[90%] mx-auto">            
                {tasks.map((t) => (
                    <div 
                    key={t.Id} 
                    className="bg-white border border-slate-200 rounded-2xl p-6 shadow-sm hover:shadow-lg hover:border-blue-400 hover:-translate-y-1 transition-all duration-300 flex flex-col justify-between min-h-[250px] group"
                    >
                    <div className="flex justify-between items-start">
                    <span className="text-[10px] font-bold text-slate-400 uppercase">#task</span>
                    <div className="flex gap-1">
                    <button onClick={() => {setValue("Id",t.Id) ; setValue("TaskTitle",t.Title); setValue("TaskDescription",t.Description); setIsEdit(true); setIsSave(false)}} className="px-3 py-1 text-xs font-medium text-blue-600 hover:bg-blue-50 rounded-md transition-colors">
                        Edit
                    </button>
                    <button onClick={async () => await deleteTask(t)} className="px-3 py-1 text-xs font-medium text-red-600 hover:bg-red-50 rounded-md transition-colors">
                        Delete
                    </button>
                    </div>     
                    </div>

                    <div onClick={async () => await toggleTask(t)} className={`relative flex items-center h-6 w-12 p-1 rounded-full cursor-pointer transition-colors duration-300 ${ t.IsActive === 1 ? "bg-blue-500" : "bg-gray-300"}`}>
                        <div className={`h-4 w-4 bg-white rounded-full shadow-sm transform transition-transform duration-300 ${t.IsActive === 1 ? "translate-x-6" : "translate-x-0"}`}></div>
                    </div>
                    
                    <div className="mt-4">
                        <h3 className="font-bold text-slate-800 text-lg line-clamp-1">{t.Title}</h3>
                        <p className="text-sm text-slate-500 line-clamp-2 mt-1">{t.Description}</p>
                    </div>

                    <div className="mt-auto pt-4">
                        <div className="h-1 w-12 bg-blue-200 rounded-full group-hover:bg-blue-500 group-hover:w-full transition-all duration-500"></div>
                    </div>
                    </div>
                ))}
                </div>
               
               </div>                    
            }
        </div>
    )
}

export default Dashboard;