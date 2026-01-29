export type TestimonialProps = {
  name: string
  rating?: number
  comment?: string
  avatar?: string
}

export function Testimonial({
  name,
  rating = 5,
  comment = '정말 좋은 서비스입니다!',
  avatar,
}: TestimonialProps) {
  const stars = Array.from({ length: 5 }, (_, i) => i < rating)

  return (
    <div className="bg-white rounded-lg shadow-md p-6">
      <div className="flex items-center gap-3 mb-4">
        {avatar ? (
          <img
            src={avatar}
            alt={name}
            className="w-12 h-12 rounded-full object-cover"
          />
        ) : (
          <div className="w-12 h-12 rounded-full bg-gray-200 flex items-center justify-center text-gray-500 font-bold">
            {name.charAt(0)}
          </div>
        )}
        <div>
          <p className="font-semibold text-gray-900">{name}</p>
          <div className="flex gap-0.5">
            {stars.map((filled, i) => (
              <span key={i} className={filled ? 'text-yellow-400' : 'text-gray-300'}>
                ★
              </span>
            ))}
          </div>
        </div>
      </div>
      <p className="text-gray-600 italic">"{comment}"</p>
    </div>
  )
}
