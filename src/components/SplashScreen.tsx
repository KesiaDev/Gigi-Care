/**
 * Splash screen para GigiCare – Pet Sitter
 * Gradiente teal/laranja, padrões de pegadas, ícone central, texto
 */
const SplashScreen = () => {
  return (
    <div
      className="fixed inset-0 flex flex-col items-center justify-center overflow-hidden"
      style={{
        background: "linear-gradient(180deg, #fef7ed 0%, #fce7d9 30%, #ccfbf1 70%, #0d9488 100%)",
      }}
    >
      {/* Paw pattern overlay */}
      <div
        className="absolute inset-0 opacity-[0.06]"
        style={{
          backgroundImage: `url("data:image/svg+xml,%3Csvg width='80' height='80' xmlns='http://www.w3.org/2000/svg'%3E%3Cpath d='M40 20c-4 0-8 3-8 8 0 2 1 4 2 5l-2 4 4-1 2-2c1 0 2 0 3-1 4-2 7-6 7-11 0-6-5-11-11-11zm-12 8c-2 0-4 1-4 3 0 1 0 2 1 2l-1 2 2 0 1-1c0 0 1 0 1 0 1-1 2-2 2-4 0-2-1-3-3-3zm24 0c-2 0-4 1-4 3 0 1 0 2 1 2l-1 2 2 0 1-1c0 0 1 0 1 0 1-1 2-2 2-4 0-2-1-3-3-3zm-18 6c-2 0-3 1-3 2 0 1 0 1 1 1l-1 1 1 0 1-1c0 0 0 0 0 0 0-1-1-1-1-1zm12 0c-2 0-3 1-3 2 0 1 0 1 1 1l-1 1 1 0 1-1c0 0 0 0 0 0 0-1-1-1-1-1z' fill='%232d3748'/%3E%3C/svg%3E")`,
          backgroundSize: "80px 80px",
        }}
      />

      {/* Icon */}
      <div className="relative z-10 flex flex-col items-center">
        <img
          src="/icon-splash.png"
          alt="GigiCare"
          className="w-32 h-32 sm:w-40 sm:h-40 drop-shadow-lg"
        />
        <h1 className="mt-6 text-2xl sm:text-3xl font-heading font-bold text-[#0f766e] tracking-tight">
          GigiCare
        </h1>
        <p className="mt-1 text-sm sm:text-base text-[#64748b] font-medium">
          Pet Sitter Platform
        </p>
      </div>
    </div>
  );
};

export default SplashScreen;
