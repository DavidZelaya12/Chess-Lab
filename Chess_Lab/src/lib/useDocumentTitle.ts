import { useEffect } from 'react'

const BRAND = 'Chess Algorithm Lab'

export function useDocumentTitle(title?: string) {
  useEffect(() => {
    document.title = title ? `${title} · ${BRAND}` : BRAND
  }, [title])
}
