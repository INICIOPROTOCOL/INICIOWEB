import { useSiteContent } from '@/hooks/useSiteContent';

const AboutIntro = () => {
  const about = useSiteContent('home.nosotros');

  return (
    <div className="text-center mb-8 relative z-10">
      <div className="inline-flex items-center justify-center w-20 h-20 rounded-2xl mb-4 bg-white/80 shadow-lg">
        <img src={about.image || '/logo_grande_fondo_azul.svg'} alt="Logo" className="w-16 h-16 object-contain" />
      </div>
      <h3 className="text-xl sm:text-2xl font-bold text-[#022550] mb-3 drop-shadow-sm font-poppins break-words">
        {about.title}
      </h3>
      <p className="text-[#022550] text-sm sm:text-base max-w-md mx-auto drop-shadow-sm font-medium font-montserrat break-words">
        {about.text}
      </p>
    </div>
  );
};

export default AboutIntro;
