import { Play } from "lucide-react";

const videos = [
  { title: "Sinais de dor que você pode não perceber", emoji: "🩺" },
  { title: "Por que gatos não gostam de mudanças", emoji: "🐱" },
  { title: "Erros comuns na alimentação", emoji: "🍽️" },
  { title: "A importância da rotina", emoji: "🕐" },
];

const VideoSection = () => {
  return (
    <section className="section-padding bg-card">
      <div className="max-w-5xl mx-auto">
        <h2 className="text-3xl md:text-5xl font-heading font-bold text-foreground text-center mb-4">
          Dicas de cuidado e <span className="text-gradient">bem-estar</span>
        </h2>
        <p className="text-center text-muted-foreground mb-12">
          Conteúdos educativos para tutores conscientes
        </p>

        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-6">
          {videos.map((video) => (
            <div
              key={video.title}
              className="bg-background rounded-2xl p-6 shadow-sm hover:shadow-md transition-all hover:-translate-y-1 flex flex-col items-center text-center gap-4"
            >
              <div className="w-16 h-16 rounded-full bg-sage-soft flex items-center justify-center">
                <span className="text-2xl">{video.emoji}</span>
              </div>
              <p className="font-heading font-semibold text-foreground text-sm leading-snug">
                {video.title}
              </p>
              <div className="flex items-center gap-2 text-primary text-sm font-heading font-semibold">
                <Play className="w-4 h-4" />
                Em breve
              </div>
            </div>
          ))}
        </div>
      </div>
    </section>
  );
};

export default VideoSection;
