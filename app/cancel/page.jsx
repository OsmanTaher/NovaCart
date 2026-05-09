'use client';

import Link from 'next/link';
import { XCircle, ArrowLeft, ShoppingBag } from 'lucide-react';


export default function CancelPage(){
    return(

        <div className='min-h-screen bg-gray-50 dark:bg-gray-900 
        flex items-center justify-center p-4'>
            <div className='max-w-md w-full bg-white
             dark:bg-gray-800 rounded-2xl shadow-xl p-8 text-center border
             border-gray-200 dark:border-gray-700'>

                <div className='w-20 h-20 bg-red-100 dark:bg-red-900/30
                 rounded-full flex items-center justify-center mx-auto mb-6'>
                    <XCircle className='w-10 h-10 text-red-600 dark:text-red-400' />

                </div>

                <h1 className='text-2xl
                 font-bold text-gray-900 dark:text-white mb-4'>
                    Payment Cancelled
                </h1>

                <p className='text-gray-600 dark:text-gray-400 mb-4'>
                    Your payment was cancelled. No charges were made. You can try again or continue shopping.

                </p>

                <div className='flex flex-col sm:flex-row gap-4'>

                    <Link href='/products' className='flex-1 inline-flex items-center
                     justify-center gap-2 py-3 bg-indigo-600
                     text-white font-medium rounded-lg hover:bg-indigo-700 transition-colors'>

                        <ShoppingBag  className='w-5 h-5'/>
                        Countinue Shopping
                    
                    </Link>

                    <Link href="/" className='flex-1 inline-flex items-center
                     justify-center gap-2 px-6 py-3 border border-gray-300
                      dark:border-gray-600 text-gray-700 dark:text-gray-300 font-medium rounded-lg
                     hover:bg-gray-50 dark:hover:bg-gray-700 transition-colors'>

                        <ArrowLeft className='w-5 h-5' />
                        Go Home
                    
                    </Link>

                </div>

            </div>

        </div>
    )
}