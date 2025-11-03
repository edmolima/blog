import { BlogPosts } from '../components/posts'

export default function Page() {
  return (
    <section>
      <h1 className="mb-8 text-2xl font-semibold tracking-tighter" style={{ color: '#FF6F61' }}>
        Edmo Lima
      </h1>
      <p className="mb-4">
        {`Software engineer passionate about building elegant solutions to complex problems.
        I write about software architecture, development best practices, and the tools that
        make us more productive. From distributed systems to developer experience, I explore
        the craft of writing great software.`}
      </p>
      <div className="my-8">
        <BlogPosts />
      </div>
    </section>
  )
}