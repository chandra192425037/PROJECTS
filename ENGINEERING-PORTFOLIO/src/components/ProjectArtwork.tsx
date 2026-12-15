import { EngineeringProject } from '../data/projects';

export function ProjectArtwork({
  project,
}: {
  project: EngineeringProject;
}) {
  const src = `${import.meta.env.BASE_URL}${project.image}`;

  return (
    <div className="relative w-full h-full bg-[#0b0b0d] overflow-hidden select-none">
      <img
        src={src}
        alt={project.title}
        loading="lazy"
        className="w-full h-full object-cover opacity-90 transition-transform duration-700 ease-out group-hover:scale-105"
      />
      <div className="absolute inset-0 bg-gradient-to-t from-[#111115] via-transparent to-[#0b0b0d]/35" />
    </div>
  );
}
