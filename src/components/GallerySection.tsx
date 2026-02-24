import pet1 from "@/assets/pet-1.jpg";
import pet2 from "@/assets/pet-2.jpg";
import pet3 from "@/assets/pet-3.jpg";
import pet4 from "@/assets/pet-4.jpg";
import pet5 from "@/assets/pet-5.jpg";
import pet6 from "@/assets/pet-6.jpg";

const pets = [
  { img: pet1, name: "Caramelo" },
  { img: pet2, name: "Mia" },
  { img: pet3, name: "Pipoca" },
  { img: pet4, name: "Luna" },
  { img: pet5, name: "Thor" },
  { img: pet6, name: "Mel" },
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

        <div className="grid grid-cols-2 md:grid-cols-3 gap-4">
          {pets.map((pet) => (
            <div
              key={pet.name}
              className="group relative rounded-2xl overflow-hidden shadow-md hover:shadow-xl transition-all"
            >
              <img
                src={pet.img}
                alt={pet.name}
                className="w-full aspect-square object-cover group-hover:scale-110 transition-transform duration-500"
                loading="lazy"
              />
              <div className="absolute inset-0 bg-gradient-to-t from-foreground/60 to-transparent opacity-0 group-hover:opacity-100 transition-opacity duration-300 flex items-end">
                <p className="p-4 font-heading font-bold text-primary-foreground text-lg">
                  {pet.name} 🐾
                </p>
              </div>
            </div>
          ))}
        </div>
      </div>
    </section>
  );
};

export default GallerySection;
