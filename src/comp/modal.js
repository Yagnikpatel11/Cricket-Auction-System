function Modal({ title, onclose, children }) {
    return (
        <div className='overlay' onMouseDown={(e) => e.target === e.currentTarget && onclose()}>
            <div className='modal'>
                <h2>{title}</h2>
                {children}
            </div>
        </div>
    )
}

export default Modal
