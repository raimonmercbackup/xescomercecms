import Link from 'next/link'

export default function Page() {
  return (
    <main className="home">
      <div className="content">
        <h1>Payload CMS proof of concept</h1>
        <p>This standalone project is kept as a minimal CMS example.</p>
        <Link className="admin" href="/admin">
          Open the admin panel
        </Link>
      </div>
    </main>
  )
}
