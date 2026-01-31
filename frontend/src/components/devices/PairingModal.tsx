/**
 * Device pairing modal.
 */

import { useState } from 'react'
import { DeviceInfo } from '../../api/devices'
import { Modal, Button, Spinner } from '../common'

interface PairingModalProps {
  device: DeviceInfo | null
  isOpen: boolean
  onClose: () => void
  onPair: (udid: string) => Promise<boolean>
}

export function PairingModal({ device, isOpen, onClose, onPair }: PairingModalProps) {
  const [isPairing, setIsPairing] = useState(false)
  const [status, setStatus] = useState<'idle' | 'waiting' | 'success' | 'error'>('idle')
  const [message, setMessage] = useState('')

  const handlePair = async () => {
    if (!device) return

    setIsPairing(true)
    setStatus('waiting')
    setMessage('Please trust this computer on your device...')

    try {
      const success = await onPair(device.udid)
      if (success) {
        setStatus('success')
        setMessage('Device paired successfully!')
        setTimeout(() => {
          onClose()
          setStatus('idle')
          setMessage('')
        }, 1500)
      } else {
        setStatus('error')
        setMessage('Pairing failed. Please try again.')
      }
    } catch (err) {
      setStatus('error')
      setMessage(err instanceof Error ? err.message : 'Pairing failed')
    } finally {
      setIsPairing(false)
    }
  }

  const handleClose = () => {
    if (!isPairing) {
      onClose()
      setStatus('idle')
      setMessage('')
    }
  }

  return (
    <Modal isOpen={isOpen} onClose={handleClose} title="Pair Device" size="sm">
      <div className="text-center py-4">
        {device && (
          <>
            <div className="mb-4">
              <p className="text-lg font-medium text-ios-gray-900 dark:text-white">
                {device.name}
              </p>
              <p className="text-sm text-ios-gray-500">{device.model}</p>
            </div>

            {status === 'idle' && (
              <p className="text-sm text-ios-gray-600 dark:text-ios-gray-400 mb-6">
                To pair this device, you'll need to tap "Trust" on the device when prompted.
              </p>
            )}

            {status === 'waiting' && (
              <div className="flex flex-col items-center gap-4 mb-6">
                <Spinner size="lg" />
                <p className="text-sm text-ios-gray-600 dark:text-ios-gray-400">
                  {message}
                </p>
              </div>
            )}

            {status === 'success' && (
              <div className="flex flex-col items-center gap-2 mb-6">
                <div className="w-12 h-12 rounded-full bg-ios-green/10 flex items-center justify-center">
                  <svg className="w-6 h-6 text-ios-green" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M5 13l4 4L19 7" />
                  </svg>
                </div>
                <p className="text-sm text-ios-green">{message}</p>
              </div>
            )}

            {status === 'error' && (
              <div className="flex flex-col items-center gap-2 mb-6">
                <div className="w-12 h-12 rounded-full bg-ios-red/10 flex items-center justify-center">
                  <svg className="w-6 h-6 text-ios-red" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M6 18L18 6M6 6l12 12" />
                  </svg>
                </div>
                <p className="text-sm text-ios-red">{message}</p>
              </div>
            )}

            <div className="flex gap-3 justify-center">
              <Button variant="secondary" onClick={handleClose} disabled={isPairing}>
                Cancel
              </Button>
              {(status === 'idle' || status === 'error') && (
                <Button onClick={handlePair} isLoading={isPairing}>
                  {status === 'error' ? 'Retry' : 'Pair Device'}
                </Button>
              )}
            </div>
          </>
        )}
      </div>
    </Modal>
  )
}
