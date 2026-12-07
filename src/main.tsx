import React from 'react'
import { createRoot } from 'react-dom/client'
import App from './App'
import './styles.css'

createRoot(document.getElementById('root')!).render(
	<React.StrictMode>
		<App />
	</React.StrictMode>,
)

if (import.meta.env.PROD && 'serviceWorker' in navigator) {
	navigator.serviceWorker
		.register(`${import.meta.env.BASE_URL}service-worker.js`)
		.catch((error: unknown) => {
			console.warn('Не удалось включить офлайн-режим NightFall', error)
		})
}
