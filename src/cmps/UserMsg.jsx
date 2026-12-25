import { useState, useEffect, useRef } from 'react'
import { useDispatch } from 'react-redux'

import { SET_ORDERS } from '../store/reducers/order.reducer'

import { eventBus, showSuccessMsg } from '../services/event-bus.service'
import { socketService } from '../services/socket.service'


export function UserMsg() {
  const [msg, setMsg] = useState(null)
  const timeoutIdRef = useRef()
  const dialogRef = useRef()

  const dispatch = useDispatch()

  useEffect(() => {
    const unsubscribe = eventBus.on('show-msg', (msg) => {
      setMsg(msg)

      if (timeoutIdRef.current) {
        clearTimeout(timeoutIdRef.current)
      }

      if (!dialogRef.current?.open) {
        dialogRef.current?.showModal()
      }

      timeoutIdRef.current = setTimeout(closeMsg, 1500)
    })

    socketService.on('send-order',(orders) => {
        dispatch({type: SET_ORDERS ,orders})
    })

    
    // socketService.on(SOCKET_EVENT_REVIEW_ABOUT_YOU, (review) => {
    //   showSuccessMsg(`New review about me ${review.txt}`)
    // })

    return () => {
      unsubscribe()
      // socketService.off(SOCKET_EVENT_REVIEW_ABOUT_YOU)

      if (timeoutIdRef.current) {
        clearTimeout(timeoutIdRef.current)
      }
    }
  }, [])

  function closeMsg() {
    setMsg(null)
    dialogRef.current?.close()
  }

  return (
    <dialog
      ref={dialogRef}
      className={`user-msg ${msg?.type} ${msg ? 'visible' : ''}`}
    >
      <button onClick={closeMsg}>x</button>
      {msg?.txt}
    </dialog>
  )
}
