import { SignIn } from "@stackframe/stack";
import Link from "next/link";

export default function SigninPage(){
    return (<div className="min-h-screen flex items-center justify-center bg-gradient-to-br from-purple-50 to-purple-100">

        <div className="max-w-md w-full space-y-8 ">
            <SignIn/>

            <div className="mt-2">
                <Link href="/" className="px-6 py-3 bg-purple-800 rounded-lg text-white hover:bg-purple-200 hover:text-black transition-colors ">Back to Home</Link>
            </div>
        </div>
    </div>)
}