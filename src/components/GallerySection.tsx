import pet1 from "@/assets/pet-1.jpg";
import pet2 from "@/assets/pet-2.jpg";
import pet3 from "@/assets/pet-3.jpg";
import pet4 from "@/assets/pet-4.jpg";

const pets = [
  { img: pet1, name: "Mimi" },
  { img: pet2, name: "Pandora" },
  { img: pet3, name: "Thor" },
  { img: pet4, name: "Mel" },
];

const GallerySection = () => {
  return (
    <section id="galeria" className="section-padding bg-background">
      <div className="max-w-6xl mx-auto">
        <h2 className="text-3xl md:text-5xl font-heading font-bold text-foreground text-center mb-4">
          Galeria de <span className="text-gradient">Pets</span> 🐾
        </h2>
        <p className="text-center text-muted-foreground mb-12">
          Alguns dos fofurinhos que já receberam todo carinho
        </p>

        <div className="grid grid-cols-2 md:grid-cols-4 gap-5">
          {pets.map((pet, index) => (
            <div
              key={pet.name}
              className="group relative rounded-3xl overflow-hidden shadow-lg hover:shadow-2xl transition-all duration-500"
              style={{ animationDelay: `${index * 100}ms` }}
            >
              <div className="aspect-square overflow-hidden">
                <img
                  src={pet.img}
                  alt={pet.name}
                  className="w-full h-full object-cover group-hover:scale-110 transition-transform duration-700 ease-out"
                  loading="lazy"
                />
              </div>
              {/* Overlay gradient */}
              <div className="absolute inset-0 bg-gradient-to-t from-foreground/70 via-foreground/10 to-transparent opacity-0 group-hover:opacity-100 transition-opacity duration-500" />
              {/* Name label */}
              <div className="absolute bottom-0 left-0 right-0 p-4 translate-y-full group-hover:translate-y-0 transition-transform duration-500 ease-out">
                <p className="font-heading font-bold text-primary-foreground text-lg drop-shadow-lg">
                  {pet.name} 🐾
                </p>
              </div>
              {/* Decorative border on hover */}
              <div className="absolute inset-0 rounded-3xl border-2 border-primary/0 group-hover:border-primary/30 transition-all duration-500" />
            </div>
          ))}
        </div>
      </div>
    </section>
  );
};

export default GallerySection;
