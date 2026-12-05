import React from 'react'
import './styles.css'
import '@/App.css'
import '@/styles/variables.css'
import 'slick-carousel/slick/slick.css'
import 'slick-carousel/slick/slick-theme.css'

export const metadata = {
  description: 'The art and work of Xesco Mercé.',
  title: 'Xesco Mercé',
}

export default async function RootLayout(props: { children: React.ReactNode }) {
  const { children } = props

  return (
    <html lang="en">
      <body>
        {children}
      </body>
    </html>
  )
}
