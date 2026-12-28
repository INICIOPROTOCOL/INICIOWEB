import Container from './Container';
import Heading from './Heading';

type Props = { title: string; eyebrow?: string; subtitle?: string; children?: React.ReactNode };

/** Encabezado de las paginas interiores. */
const PageHero = ({ children, ...heading }: Props) => (
  <section className="bg-gradient-to-br from-brand-navy-900 via-brand-navy to-brand-navy-700 py-10 text-white sm:py-16">
    <Container>
      <Heading {...heading} as="h1" align="left" inverted className="mb-0 sm:mb-0" />
      {children && <div className="mt-6 flex flex-col gap-3 sm:flex-row">{children}</div>}
    </Container>
  </section>
);

export default PageHero;
