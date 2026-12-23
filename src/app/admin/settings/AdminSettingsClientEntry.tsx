'use client'

import dynamic from 'next/dynamic'

const AdminSettingsPageClient = dynamic(() => import('./AdminSettingsPageClient'), {
    ssr: false,
})

export default function AdminSettingsClientEntry() {
    return <AdminSettingsPageClient />
}
