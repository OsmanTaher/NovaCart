'use client';

import { useState } from 'react';
import { useRouter } from 'next/navigation';
import { CheckCheck } from 'lucide-react';

export default function MarkAllReadButton(){
    const [loading , setLoading] = useState(false)
    const router = useRouter()

    const handleMarkAll = async()=>{
        setLoading(true)
        try{

        }catch(err){

        }finally{
            setLoading(false)
        }
    }
    return(
        <button onClick={handleMarkAll} >

        </button>
    )
}