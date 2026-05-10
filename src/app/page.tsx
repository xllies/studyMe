import dynamic from 'next/dynamic'

const UploadPageClient = dynamic(() => import('./UploadPageClient'), { ssr: false })

export default function Page() {
  return <UploadPageClient />
}
