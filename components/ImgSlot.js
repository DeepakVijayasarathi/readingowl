import Icon from './Icon'

// Placeholder for a photo/illustration. `prompt` is an AI-image prompt the owner can use to generate the picture,
// then replace this component with an <img>. Sizes are suggestions.
export default function ImgSlot({ name, prompt, ratio = '16 / 9', size = '1600 x 900', className = '' }) {
  return (
    <figure className={`imgslot ${className}`} style={{ aspectRatio: ratio }}>
      <div className="imgslot-in">
        <span className="imgslot-ic"><Icon name="image" size={26} /></span>
        <b>{name}</b>
        <span className="imgslot-sz">Image placeholder · {size}px</span>
        <p><em>Prompt:</em> {prompt}</p>
      </div>
    </figure>
  )
}
