const CTASection = () => {
  return (
    <section className="section-padding bg-gradient-to-br from-primary to-blue-gray text-primary-foreground">
      <div className="max-w-3xl mx-auto text-center">
        <h2 className="text-3xl md:text-5xl font-heading font-bold mb-6">
          Seu pet merece cuidado, carinho e segurança. 💛
        </h2>
        <p className="text-lg md:text-xl opacity-90 mb-10 leading-relaxed">
          Viaje tranquilo. Trabalhe tranquilo. Descanse tranquilo.
          <br />
          Eu cuido do seu melhor amigo com todo amor.
        </p>
        <a
          href="https://wa.me/5543999999999"
          target="_blank"
          rel="noopener noreferrer"
          className="inline-flex items-center gap-2 px-10 py-5 rounded-2xl bg-primary-foreground text-primary font-heading font-bold text-xl hover:scale-105 transition-transform shadow-xl gentle-bounce"
        >
          🐾 Agendar visita
        </a>
      </div>
    </section>
  );
};

export default CTASection;
