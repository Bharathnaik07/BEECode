import axios from 'axios'

const API_BASE = import.meta.env.VITE_API_BASE || 'http://localhost:8000/api'

export const api = axios.create({
	baseURL: API_BASE,
})

api.interceptors.request.use((config) => {
	const token = localStorage.getItem('token')
	if (token) {
		config.headers = config.headers ?? {}
		config.headers['Authorization'] = `Bearer ${token}`
	}
	return config
})

export type SubmitResponse = {
	id: number
	compile_success: boolean
	runtime_success: boolean
	error_output?: string | null
	explanation_text?: string | null
	runtime_output?: string | null
	needs_input?: boolean
	input_prompts?: string[]
	submission_time: string
}


