'use client';
import React, { useState } from 'react';
import Link from 'next/link';
import axios from 'axios';
import toast from 'react-hot-toast';
import { useRouter } from 'next/navigation';


interface SignupFormData {
    Username: string;
    Email: string;
    Password: string;
}
const Signup = () => {
    const [formData,setFormData] = useState<SignupFormData>({
         Username : '',
         Email : '',
         Password : ''
    })
    const router = useRouter();

    const handleSubmit = async (e: React.FormEvent<HTMLFormElement>) => {
        e.preventDefault();
        console.log(formData);
        const toastId = toast.loading("Saving Your Data");
        try {
            if(!formData.Email)
            {
                toast.error("Enter Your Email");
                return;
            }
            if(!formData.Password)
            {
                toast.error("Enter Your Password");
                return;
            }
            if(!formData.Username)
            {
                toast.error("Enter Your Username");
                return; 
            }

            const response = await axios.post("https://tasks-uebu.onrender.com/api/v1/auth/signup",formData);

            if(response.data.flag == 0)
            {
                throw new Error  (response.data.flag_message || "something went wrong");
            }

            toast.success(response.data.flag_message);
            toast.dismiss(toastId);
            router.push("/");
        }catch(error)
        {   
            toast.error((error as any).response?.data?.flag_message || "something went wrong");
            toast.dismiss(toastId);
        }
    };
    
    const formchangeHandler = (e:React.ChangeEvent<HTMLInputElement>):void => {
        setFormData( (prev) => ({
            ...prev,
            [e.target.name] : e.target.value
        }))
    }

    return (
      <div className="flex items-center justify-center min-h-screen bg-slate-100">
        {/* main-div */}
        <div className="bg-white rounded-2xl flex flex-col gap-3 py-4 px-16 w-full max-w-md">
            {/* head-div */}
            <div className="text-center">
                <h1 className="font-bold text-2xl">Task - Flow</h1>
            </div>
            <p className="text-center text-slate-500 text-md">Enter your Details, Sign up</p>
            {/* form-div */}
            <form onSubmit={handleSubmit} className="flex flex-col gap-4">
                <div className="flex flex-col gap-2">
                    <label>Username</label>
                    <input onChange ={formchangeHandler} value={formData.Username} name='Username' type="text" required className="border-blue-300 border rounded-md p-2" placeholder="Username"/>
                </div>
                <div className="flex flex-col gap-2">
                    <label>Email</label>
                    <input onChange ={formchangeHandler} type="email" value={formData.Email} name='Email'  required className="border-blue-300 border rounded-md p-2" placeholder="Email"/>
                </div>
                <div className="flex flex-col gap-2">
                    <label>Password</label>
                    <input onChange ={formchangeHandler} type="password" value={formData.Password} name='Password' required className="border-blue-300 border rounded-md p-2" placeholder="********"/>
                </div>
                <button type="submit" className="bg-green-500 text-white font-bold rounded-md p-2 cursor-pointer">Sign Up</button>
            </form>
            <div>You have your account, <Link href = '/'> <span className='mx-1 text-green-500 font-bold hover:underline'>Sign In</span> </Link> </div>
        </div>
    </div>
  )
}

export default Signup;