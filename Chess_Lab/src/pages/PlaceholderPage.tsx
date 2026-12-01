import { ButtonLink } from '../components/ui/Button'
import { Eyebrow } from '../components/ui/Eyebrow'

type PlaceholderPageProps = {
  title: string
}

export function PlaceholderPage({ title }: PlaceholderPageProps) {
  return (
    <section className="mx-auto flex w-full max-w-7xl flex-1 flex-col items-start justify-center gap-4 px-4 py-16 md:px-8">
      <Eyebrow icon="construction">En construcción</Eyebrow>
      <h1 className="text-headline-xl-mobile text-text-primary md:text-headline-xl">
        {title}
      </h1>
      <p className="max-w-xl text-body-lg text-text-muted">
        Esta pantalla todavía no está implementada.
      </p>
      <ButtonLink to="/" variant="secondary" icon="home">
        Volver al inicio
      </ButtonLink>
    </section>
  )
}
