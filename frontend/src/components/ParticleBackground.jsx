import { useCallback } from "react";
import Particles from "@tsparticles/react";
import { loadSlim } from "@tsparticles/slim";

const ParticleBackground = () => {
    const particlesInit = useCallback(async (engine) => {
        // loadSlim drops massive unused modules to perform extremely fast
        await loadSlim(engine);
    }, []);

    return (
        <div className="absolute inset-0 z-0 pointer-events-auto">
            <Particles
                id="tsparticles"
                init={particlesInit}
                options={{
                    background: {
                        color: {
                            value: "transparent",
                        },
                    },
                    fpsLimit: 120,
                    interactivity: {
                        events: {
                            onClick: {
                                enable: true,
                                mode: "push",
                            },
                            onHover: {
                                enable: true,
                                mode: "grab",
                            },
                            resize: true,
                        },
                        modes: {
                            push: {
                                quantity: 4,
                            },
                            grab: {
                                distance: 200,
                                links: {
                                    opacity: 0.5,
                                },
                            },
                        },
                    },
                    particles: {
                        color: {
                            value: "#2dd4bf", // Teal-400
                        },
                        links: {
                            color: "#6366f1", // Indigo-400
                            distance: 150,
                            enable: true,
                            opacity: 0.2,
                            width: 1,
                        },
                        move: {
                            direction: "none",
                            enable: true,
                            outModes: {
                                default: "bounce",
                            },
                            random: true,
                            speed: 1,
                            straight: false,
                        },
                        number: {
                            density: {
                                enable: true,
                                area: 1000,
                            },
                            value: 80,
                        },
                        opacity: {
                            value: 0.3,
                            animation: {
                                enable: true,
                                speed: 0.5,
                                minimumValue: 0.1,
                            }
                        },
                        shape: {
                            type: "circle",
                        },
                        size: {
                            value: { min: 1, max: 3 },
                            animation: {
                                enable: true,
                                speed: 2,
                                minimumValue: 0.5,
                            }
                        },
                    },
                    detectRetina: true,
                }}
                className="absolute inset-0 w-full h-full"
            />
            
            {/* Absolute Deep Radial Vignette to focus center content */}
            <div className="absolute inset-0 bg-[radial-gradient(ellipse_at_center,_var(--tw-gradient-stops))] from-transparent via-[#000000_60%] to-[#000000_100%] pointer-events-none opacity-80" />
        </div>
    );
};

export default ParticleBackground;
