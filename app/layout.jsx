import './globals.css'
import { AuthProvider } from '@/components/providers/AuthProvider'
import Navbar from '@/components/layout/Navbar'

import FloatingChatButton from '@/components/ui/FloatingChatButton'

export const metadata = {
    title: 'NovaCart',
    description: ' E-Commerce Platform',
}

export default function RootLayout({ children }) {
    return (
        <html lang="en" suppressHydrationWarning>
            <body suppressHydrationWarning>
                <AuthProvider>
                    <Navbar />
                    <FloatingChatButton />
                    <main>{children}</main>
                </AuthProvider>
            </body>
        </html>
    )
}
