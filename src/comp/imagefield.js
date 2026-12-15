import { useRef } from 'react'
import { fileToDataUrl } from '../imageUpload'

// Upload from computer, or paste a link. `preview` is the element shown on the left.
function ImageField({ label, value, onchange, preview, onerror, crop, keepAlpha }) {
    const fileRef = useRef(null)
    const isUploaded = value.startsWith('data:')

    const choose = async (e) => {
        const file = e.target.files[0]
        e.target.value = ''   // allow choosing the same file again
        if (!file) return
        try { onchange(await fileToDataUrl(file, { crop, keepAlpha, max: keepAlpha ? 256 : 320 })) }
        catch (err) { onerror && onerror(err.message) }
    }

    return (
        <div className='imgfield'>
            <div className='imgfield-preview'>{preview}</div>
            <div className='imgfield-body'>
                <span className='imgfield-label'>{label}</span>
                <div className='imgfield-buttons'>
                    <button type='button' className='btn small ghost' onClick={() => fileRef.current.click()}>📁 Upload from computer</button>
                    {value && <button type='button' className='btn small danger' onClick={() => onchange("")}>Remove</button>}
                    <input ref={fileRef} type='file' accept='image/*' hidden onChange={choose} />
                </div>
                <input value={isUploaded ? "" : value} onChange={(e) => onchange(e.target.value)}
                    placeholder={isUploaded ? "Image uploaded ✓  (or paste a link)" : "…or paste an image link https://"} />
            </div>
        </div>
    )
}

export default ImageField
