import React from 'react';
import { FontAwesomeIcon } from '@fortawesome/react-fontawesome';
import TecLogo from '../assets/tecLogo.png'; // adjust filename
import { socialLinks } from '../constants';

const Footer = () => {
    return (
        <section
            className="relative w-full bg-cover bg-center"
        >
            {/* Stacked and centred on phones, one row from md (768px) */}
            <div className="bg-black/80 flex flex-col md:flex-row justify-between items-center gap-8 md:gap-6 px-6 md:px-10 py-8 text-white text-center md:text-left">
                {/* Address */}
                <div className="text-sm">
                    <p className="font-bold text-base mb-1">Address</p>
                    <p>México, Nuevo León, Monterrey, Instituto</p>
                    <p>Tecnológico de Estudios Superiores</p>
                    <p>Av. Eugenio Garza Sada 2501 Sur, Tecnológico, 64700</p>
                </div>

                {/* Social Media */}
                <div className="flex flex-col items-center gap-3">
                    <p className="font-bold text-sm">Social Media</p>
                    <div className="flex flex-row flex-wrap justify-center gap-1 md:gap-2">
                        {socialLinks.map(({ name, href, icon }) => (
                            <a key={name} href={href} target='_blank' rel='noopener noreferrer' aria-label={`VantTec on ${name}`} className='inline-flex items-center justify-center min-w-11 min-h-11'>
                                <FontAwesomeIcon icon={icon} size='2x' aria-hidden='true' />
                            </a>
                        ))}
                    </div>
                </div>

                {/* Tec Logo */}
                <img src={TecLogo} alt="Tec de Monterrey" className="h-12 md:h-16 w-auto max-w-full" />
            </div>
        </section>
    );
};

export default Footer;