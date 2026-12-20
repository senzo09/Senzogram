(()=>{
const onImageLoad=event=>{const image=event.target;if(!(image instanceof HTMLImageElement)||!image.closest('.ph'))return;image.classList.add('is-loaded');image.classList.remove('is-broken');const gallery=image.closest('.ph');gallery.classList.remove('is-image-error')};
const onImageError=event=>{const image=event.target;if(!(image instanceof HTMLImageElement)||!image.closest('.ph'))return;image.classList.remove('is-loaded');image.classList.add('is-broken');const gallery=image.closest('.ph');if([...gallery.querySelectorAll('img')].every(item=>item.classList.contains('is-broken')))gallery.classList.add('is-image-error')};
document.addEventListener('load',onImageLoad,true);document.addEventListener('error',onImageError,true);
document.querySelectorAll('.ph img').forEach(image=>{if(image.complete&&image.naturalWidth)image.classList.add('is-loaded');else if(image.complete&&image.naturalWidth===0)onImageError({target:image})});
})();
