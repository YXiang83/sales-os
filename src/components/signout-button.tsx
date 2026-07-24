"use client";
import { signOut } from "next-auth/react";
export function SignOutButton(){return <button className="btn btn-secondary" style={{width:"100%"}} onClick={()=>signOut({callbackUrl:"/signin"})}>登出</button>}
