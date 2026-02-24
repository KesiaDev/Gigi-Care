import testimonial1 from "@/assets/testimonial-1.png";
import testimonial2 from "@/assets/testimonial-2.png";
import testimonial3 from "@/assets/testimonial-3.png";
import testimonial4 from "@/assets/testimonial-4.png";

const testimonials = [testimonial1, testimonial2, testimonial3, testimonial4];

const TestimonialsSection = () => {
  return (
    <section id="depoimentos" className="section-padding bg-card">
      <div className="max-w-6xl mx-auto">
        <h2 className="text-3xl md:text-5xl font-heading font-bold text-foreground text-center mb-4">
          Quem já confiou, <span className="text-gradient">recomenda</span> 🐾
        </h2>
        <p className="text-center text-muted-foreground mb-12 max-w-xl mx-auto">
          Cada mensagem é um pedacinho de confiança.
        </p>

        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-6">
          {testimonials.map((img, i) => (
            <div
              key={i}
              className="bg-background rounded-2xl p-3 shadow-md hover:shadow-xl transition-all hover:-translate-y-1 rotate-[-1deg] hover:rotate-0"
              style={{ transform: `rotate(${i % 2 === 0 ? -2 : 2}deg)` }}
            >
              <div className="rounded-xl overflow-hidden">
                <img
                  src={img}
                  alt={`Depoimento de cliente ${i + 1}`}
                  className="w-full h-auto"
                  loading="lazy"
                />
              </div>
              <div className="flex justify-center gap-1 mt-3 mb-1">
                {[...Array(5)].map((_, j) => (
                  <span key={j} className="text-golden text-sm">⭐</span>
                ))}
              </div>
            </div>
          ))}
        </div>
      </div>
    </section>
  );
};

export default TestimonialsSection;
