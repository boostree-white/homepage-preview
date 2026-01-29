export type ContactFormProps = {
  fields?: string
}

export function ContactForm({ fields = 'name,email,message' }: ContactFormProps) {
  const fieldList = fields.split(',').map((f) => f.trim())

  const fieldLabels: Record<string, string> = {
    name: '이름',
    email: '이메일',
    phone: '전화번호',
    message: '메시지',
    company: '회사명',
    subject: '제목',
  }

  return (
    <form className="space-y-4" onSubmit={(e) => e.preventDefault()}>
      {fieldList.map((field) => (
        <div key={field}>
          <label className="block text-sm font-medium text-gray-700 mb-1">
            {fieldLabels[field] || field}
          </label>
          {field === 'message' ? (
            <textarea
              className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent"
              rows={4}
              placeholder={`${fieldLabels[field] || field}을(를) 입력하세요`}
            />
          ) : (
            <input
              type={field === 'email' ? 'email' : 'text'}
              className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent"
              placeholder={`${fieldLabels[field] || field}을(를) 입력하세요`}
            />
          )}
        </div>
      ))}
      <button
        type="submit"
        className="w-full px-4 py-2 bg-blue-500 text-white font-medium rounded-lg hover:bg-blue-600 transition-colors"
      >
        제출하기
      </button>
    </form>
  )
}
