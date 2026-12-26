import { useSiteContent } from '@/hooks/useSiteContent';

const Faq = () => {
  const { items } = useSiteContent('home.faq');
  if (items.length === 0) return null;

  return (
    <section className="py-8 sm:py-12 bg-gray-50">
      <div className="max-w-3xl mx-auto px-4 sm:px-6">
        <h2 className="text-2xl sm:text-3xl font-bold text-[#022550] text-center mb-8 font-poppins">
          Preguntas frecuentes
        </h2>
        <div className="space-y-3">
          {items.map((item, index) => (
            <details key={index} className="bg-white rounded-xl border border-gray-200 break-words [overflow-wrap:anywhere]">
              <summary className="cursor-pointer p-4 font-semibold text-gray-900">{item.q}</summary>
              <p className="px-4 pb-4 text-gray-600 whitespace-pre-line font-montserrat">{item.a}</p>
            </details>
          ))}
        </div>
      </div>
    </section>
  );
};

export default Faq;
