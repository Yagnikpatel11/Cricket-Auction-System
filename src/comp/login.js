import { useState } from 'react'
import { api } from '../api'

function Login({ onlogin }) {
    const [username, setusername] = useState("")
    const [password, setpassword] = useState("")
    const [error, seterror] = useState("")
    const [busy, setbusy] = useState(false)

    const submit = async (e) => {
        e.preventDefault()
        seterror(""); setbusy(true)
        try {
            const data = await api('/auth/login', { method: 'POST', body: { username, password } })
            onlogin(data.token)
        } catch (err) {
            seterror(err.message); setbusy(false)
        }
    }

    return (
        <div className='login'>
            <div className='login-hero'>
                <div className='ball' />
                <h1>Run your cricket auction<br />like a pro.</h1>
                <p>Free, simple and made for local tournaments.</p>
                <div className='hero-tags'><span>⚡ Live bidding</span><span>🛡️ Purse rules</span><span>📺 Projector ready</span></div>
            </div>
            <div className='login-form-side'>
                <form className='login-card' onSubmit={submit}>
                    <h2>Admin login</h2>
                    <p className='muted'>Sign in to manage the auction</p>
                    {error && <div className='alert'>{error}</div>}
                    <label>Username<input value={username} onChange={(e) => setusername(e.target.value)} required autoFocus /></label>
                    <label>Password<input type='password' value={password} onChange={(e) => setpassword(e.target.value)} required /></label>
                    <button className='btn primary big' disabled={busy}>{busy ? "Please wait..." : "Log in"}</button>
                </form>
            </div>
        </div>
    )
}

export default Login
