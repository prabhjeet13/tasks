'use client';

import React, { useState } from 'react';
import Link from 'next/link';
import toast from 'react-hot-toast';
import axios from 'axios';
import { useRouter } from 'next/navigation';
import { setCredentials } from './redux/slices/authSlice';
import { useDispatch } from 'react-redux';
export default function Home() {
  
  const [identifier, setidentifier] = useState<string>('');
  const [password, setpassword] = useState<string>('');
  const router = useRouter();
  const dispatch = useDispatch();

    const handleSubmit = async (e: React.FormEvent<HTMLFormElement>) => {
        e.preventDefault();
        const toastId = toast.loading("Waiting For Verifcation");
        try {
            if(!password)
            {
                toast.error("Enter Your password");
                return;
            }
            if(!identifier)
            {
                toast.error("Enter Your Username");
                return; 
            }

            const response = await axios.post("https://tasks-uebu.onrender.com/api/v1/auth/signin",{identifier,password});

            toast.success(response.data.flag_message);
            toast.dismiss(toastId);
            // time for state-handling
            localStorage.setItem("user",JSON.stringify(response.data.userdata))
            localStorage.setItem("access_token",JSON.stringify(response.data.access_token))
            localStorage.setItem("refresh_token",JSON.stringify(response.data.refresh_token))
            dispatch(setCredentials({
              user: response.data.user, 
              access_token: response.data.access_token,
              refresh_token: response.data.refresh_token
            }));
            router.push("/dashboard");
        }catch(error)
        {   
            toast.error((error as any).response?.data?.flag_message || "something went wrong");
            toast.dismiss(toastId);
        }
    };

  return (
    <div className="flex min-h-screen items-center justify-center bg-slate-100 px-4">
      <div className="w-full max-w-md rounded-2xl bg-white p-8 shadow-xl border border-slate-200">
        
        <div className="mb-8 text-center">
          <h1 className="text-3xl font-bold text-slate-800">Task-Flow</h1>
          <p className="text-slate-500 mt-2">Please enter your details to sign in</p>
        </div>

        <form onSubmit={handleSubmit} className="space-y-5">
          <div>
            <label className="block text-sm font-semibold text-slate-700 mb-1">Username or Email</label>
            <input
              type="text"
              required
              value={identifier}
              onChange={(e) => setidentifier(e.target.value)}
              className="w-full rounded-lg border border-slate-300 px-4 py-2 outline-none focus:ring-2 focus:ring-blue-500 transition-all text-slate-800"
              placeholder="Username or email"
            />
          </div>

          <div>
            <label className="block text-sm font-semibold text-slate-700 mb-1">password</label>
            <input
              type="password"
              required
              value={password}
              onChange={(e) => setpassword(e.target.value)}
              className="w-full rounded-lg border border-slate-300 px-4 py-2 outline-none focus:ring-2 focus:ring-blue-500 transition-all text-slate-800"
              placeholder="••••••••"
            />
          </div>

          <button
            type="submit"
            className="w-full rounded-lg bg-blue-600 py-3 font-bold text-white shadow-lg hover:bg-blue-700 active:scale-[0.98] transition-all"
          >
            Sign In
          </button>
        </form>

        <div className="mt-6 text-center text-sm text-slate-600">
          Don't have an account?{' '}
          <Link href="/signup" className="font-bold text-blue-600 hover:underline">
            Create account
          </Link>
        </div>
      </div>
    </div>
  );
}