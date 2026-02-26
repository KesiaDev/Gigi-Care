import {
  Accordion,
  AccordionContent,
  AccordionItem,
  AccordionTrigger,
} from "@/components/ui/accordion";

const faqs = [
  {
    q: "Quantas visitas por dia?",
    a: "O número de visitas é combinado previamente com o tutor, de acordo com a necessidade do pet. Geralmente são de 1 a 3 visitas diárias.",
  },
  {
    q: "Você envia fotos e vídeos?",
    a: "Sim! Envio atualizações com fotos e vídeos em tempo real para que você acompanhe seu pet com tranquilidade.",
  },
  {
    q: "Como funciona a visita prévia?",
    a: "Antes de iniciar o serviço, faço uma visita prévia para conhecer o pet, entender a rotina e combinar todos os detalhes com o tutor.",
  },
  {
    q: "Você atende emergências?",
    a: "Em caso de qualquer alteração no comportamento do animal, entro em contato imediatamente com o tutor e encaminho o pet ao veterinário mais próximo, permitindo uma intervenção rápida e eficaz.",
  },
  {
    q: "Administra medicamentos?",
    a: "Sim, tenho experiência e formação para administrar medicamentos via oral, tópica e outras formas, sempre seguindo a prescrição veterinária.",
  },
];

const FAQSection = () => {
  return (
    <section id="faq" className="section-padding bg-beige-warm">
      <div className="max-w-3xl mx-auto">
        <h2 className="text-3xl md:text-5xl font-heading font-bold text-foreground text-center mb-4">
          Perguntas <span className="text-gradient">frequentes</span>
        </h2>
        <p className="text-center text-muted-foreground mb-12">
          Tire suas dúvidas antes de agendar
        </p>

        <Accordion type="single" collapsible className="space-y-3">
          {faqs.map((faq, i) => (
            <AccordionItem
              key={i}
              value={`item-${i}`}
              className="bg-card rounded-2xl px-6 border-none shadow-sm"
            >
              <AccordionTrigger className="font-heading font-semibold text-foreground hover:no-underline py-5">
                {faq.q}
              </AccordionTrigger>
              <AccordionContent className="text-muted-foreground pb-5">
                {faq.a}
              </AccordionContent>
            </AccordionItem>
          ))}
        </Accordion>
      </div>
    </section>
  );
};

export default FAQSection;
