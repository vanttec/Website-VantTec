import barcoImage from "../../assets/Barco.jpeg";
import roboboatLogo from "../../assets/roboboat logo.png";

const HeroUSV = () => (
    <>
        <section className="relative w-full min-h-[560px] h-[100svh] max-h-[1150px] flex flex-col justify-between gap-6">
            {/* Background Image */}
            <div className="absolute inset-0 w-full h-full">
                <img
                    src={barcoImage}
                    alt="USV Background"
                    className="w-full h-full object-cover object-bottom" />
                {/* Optional dark overlay for better text readability */}
                <div className="absolute inset-0 bg-black/40"></div>
            </div>

            {/* Text Content */}
            <div className="relative z-10 max-w-7xl px-6 md:px-16 xl:px-48 pt-28">
                <h1 className="text-4xl md:text-6xl lg:text-7xl font-bold text-white text-left text-balance">
                    Introducing our<br />unmanned surface vehicle
                </h1>
            </div>

            {/* Bottom Right Text */}
            <div className="relative z-10 mx-auto px-6 md:pl-44 pb-10 md:pb-20 w-full flex justify-end">
                <div className="flex flex-col items-start">
                    <span className="text-2xl md:text-7xl font-semibold text-white italic">
                        for
                    </span>
                    <img className="h-32 md:h-56 lg:h-72 -mt-10 md:-mt-16 lg:-mt-24" src={roboboatLogo} alt="roboboat" />
                </div>
            </div>
        </section><div className="w-full px-4 md:px-16 py-10 md:py-16 bg-black/20">
            <div className="flex justify-center">
                <iframe
                                        src="https://www.youtube.com/embed/sU8FpylVm00"
                    title="YouTube video player"
                    frameBorder="0"
                    allow="accelerometer; autoplay; clipboard-write; encrypted-media; gyroscope; picture-in-picture; web-share"
                    allowFullScreen
                    className="w-full max-w-6xl aspect-video rounded-lg"
                ></iframe>
            </div>
        </div>
    </>
);

export default HeroUSV;
