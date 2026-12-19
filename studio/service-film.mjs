// The original MP4 link also works without scripting. Only load the movie on demand.
export function serviceFilm({id, file, title, label, seconds}) {
  const media = '/media/' + file
  const minutes = Math.floor(seconds / 60)
  const duration = minutes + ':' + String(seconds % 60).padStart(2, '0')
  const spoken = [
    minutes && minutes + (minutes === 1 ? ' minute' : ' minutes'),
    seconds % 60 && seconds % 60 + (seconds % 60 === 1 ? ' second' : ' seconds')
  ].filter(Boolean).join(' ')
  return {
    trigger(className, artwork) {
      return `<a class="${className}" href="${media}.mp4" aria-label="Watch video: ${label}, ${spoken}" aria-haspopup="dialog" aria-controls="${id}" data-service-film>
        ${artwork}
        <span class="film-play">
          <svg aria-hidden="true" viewBox="0 0 24 24" fill="currentColor"><path d="M8 5.7a1 1 0 0 1 1.52-.85l10 6.3a1 1 0 0 1 0 1.7l-10 6.3A1 1 0 0 1 8 18.3z"/></svg>
          Watch video <span>${duration}</span>
        </span>
      </a>`
    },
    dialog: `<dialog id="${id}" class="service-film vp-dialog" aria-labelledby="${id}-title">
      <div><span id="${id}-title">${title}</span><button type="button" aria-label="Close video">Close <span aria-hidden="true">×</span></button></div>
      <video playsinline controls preload="none" poster="${media}.webp" aria-label="${label}">
        <track kind="captions" src="${media}.vtt" srclang="en" label="English">
      </video>
    </dialog>`
  }
}
