import React from 'react'
import './styles.css'

export const metadata = {
  description: 'A minimal local Payload CMS proof of concept.',
  title: 'Payload CMS POC',
}

export default async function RootLayout(props: { children: React.ReactNode }) {
  const { children } = props

  return (
    <html lang="en">
      <body>
        <main>{children}</main>
      </body>
    </html>
  )
}
