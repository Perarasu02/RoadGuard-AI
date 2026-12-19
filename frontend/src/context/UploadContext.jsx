import {
  createContext,
  useCallback,
  useContext,
  useEffect,
  useMemo,
  useRef,
  useState,
} from 'react'

const UploadContext = createContext(null)

export function UploadProvider({ children }) {
  const [source, setSource] = useState(null)
  const sourceRef = useRef(null)

  const rememberFile = useCallback((file) => {
    if (sourceRef.current?.url) URL.revokeObjectURL(sourceRef.current.url)
    const nextSource = {
      file,
      name: file.name,
      url: URL.createObjectURL(file),
      videoId: null,
    }
    sourceRef.current = nextSource
    setSource(nextSource)
  }, [])

  const setVideoId = useCallback((videoId) => {
    if (!sourceRef.current) return
    const nextSource = { ...sourceRef.current, videoId }
    sourceRef.current = nextSource
    setSource(nextSource)
  }, [])

  const clearSource = useCallback(() => {
    if (sourceRef.current?.url) URL.revokeObjectURL(sourceRef.current.url)
    sourceRef.current = null
    setSource(null)
  }, [])

  useEffect(() => () => {
    if (sourceRef.current?.url) URL.revokeObjectURL(sourceRef.current.url)
  }, [])

  const value = useMemo(
    () => ({ source, rememberFile, setVideoId, clearSource }),
    [source, rememberFile, setVideoId, clearSource],
  )

  return <UploadContext.Provider value={value}>{children}</UploadContext.Provider>
}

export function useUploadSource() {
  const context = useContext(UploadContext)
  if (!context) throw new Error('useUploadSource must be used inside UploadProvider')
  return context
}
