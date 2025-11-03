import { BlogPosts } from '../components/posts'

export default function Page() {
  return (
    <section>
      <h1 className="mb-6 md:mb-8 text-xl md:text-2xl font-semibold tracking-tighter" style={{ color: '#FF6F61' }}>
        Looped by Edmo
      </h1>
      <p className="mb-4 text-base md:text-lg leading-relaxed">
        {`What I'm learning, what I know, and what I'm learning again.
        Essays on timeless fundamentals and evolving ideas in software engineering.`}
      </p>
      <div className="my-6 md:my-8">
        <h2 className="mb-3 md:mb-4 text-xl md:text-2xl" style={{ color: '#FF6F61' }}>Articles</h2>
        <BlogPosts />
      </div>
    </section>
  )
}