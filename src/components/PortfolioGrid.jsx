import { useMemo, useState } from 'react'
import { Link } from 'react-router-dom'
import { AnimatePresence, motion } from 'framer-motion'
import { ArrowUpRight } from 'lucide-react'

function categoriesOf(project) {
  return String(project.category || '')
    .split(',')
    .map((c) => c.trim())
    .filter(Boolean)
}

/** Layout bento: alguns itens ocupam 2 colunas ou 2 linhas. */
function spanClass(index) {
  const pattern = index % 7
  if (pattern === 0) return 'sm:col-span-2 sm:row-span-2'
  if (pattern === 3) return 'lg:row-span-2'
  if (pattern === 5) return 'sm:col-span-2'
  return ''
}

/**
 * Grade de portfólio com filtro por categoria.
 * @param {{ projects: array, limit?: number, filters?: boolean }} props
 */
export default function PortfolioGrid({ projects = [], limit, filters = true }) {
  const [active, setActive] = useState('Todos')

  const categories = useMemo(() => {
    const set = new Set()
    projects.forEach((p) => categoriesOf(p).forEach((c) => set.add(c)))
    return ['Todos', ...set]
  }, [projects])

  const visible = useMemo(() => {
    const list =
      active === 'Todos' ? projects : projects.filter((p) => categoriesOf(p).includes(active))
    return limit ? list.slice(0, limit) : list
  }, [projects, active, limit])

  return (
    <div>
      {filters && categories.length > 2 && (
        <div className="-mx-4 mb-8 flex gap-2 overflow-x-auto px-4 pb-1 sm:mx-0 sm:flex-wrap sm:px-0" role="tablist" aria-label="Filtrar por categoria">
          {categories.map((cat) => (
            <button
              key={cat}
              type="button"
              role="tab"
              aria-selected={active === cat}
              onClick={() => setActive(cat)}
              className={`h-9 shrink-0 rounded-full border px-4 text-sm transition ${
                active === cat
                  ? 'border-brand bg-brand-gradient font-semibold text-white'
                  : 'border-edge text-white/65 hover:border-white/30 hover:text-white'
              }`}
            >
              {cat}
            </button>
          ))}
        </div>
      )}

      <motion.div
        layout
        className="grid grid-flow-dense auto-rows-[15rem] grid-cols-1 gap-4 sm:auto-rows-[16rem] sm:grid-cols-2 lg:grid-cols-4"
      >
        <AnimatePresence mode="popLayout">
          {visible.map((project, index) => (
            <motion.article
              layout
              key={project.id}
              initial={{ opacity: 0, scale: 0.97 }}
              animate={{ opacity: 1, scale: 1 }}
              exit={{ opacity: 0, scale: 0.97 }}
              transition={{ duration: 0.35, ease: [0.22, 1, 0.36, 1] }}
              className={spanClass(index)}
            >
              <Link
                to={`/projetos/${project.slug || project.id}`}
                className="group relative block h-full overflow-hidden rounded-3xl border border-edge bg-night-2"
              >
                {project.image ? (
                  <img
                    src={project.image}
                    alt={project.name}
                    loading="lazy"
                    className="absolute inset-0 h-full w-full object-cover transition duration-700 ease-out group-hover:scale-[1.05]"
                  />
                ) : null}
                <div className="absolute inset-0 bg-gradient-to-t from-night/90 via-night/20 to-transparent opacity-80 transition group-hover:opacity-100" />

                <div className="absolute inset-x-0 bottom-0 flex items-end justify-between gap-3 p-5">
                  <div className="min-w-0">
                    <p className="text-xs font-medium tracking-wide text-white/60 uppercase">
                      {project.category}
                    </p>
                    <h3 className="font-display mt-1 truncate text-xl font-semibold tracking-tight text-white sm:text-2xl">
                      {project.name}
                    </h3>
                  </div>
                  <span className="flex h-10 w-10 shrink-0 translate-y-2 items-center justify-center rounded-full bg-brand-gradient text-white opacity-0 transition duration-300 group-hover:translate-y-0 group-hover:opacity-100 group-focus-visible:translate-y-0 group-focus-visible:opacity-100">
                    <ArrowUpRight size={18} strokeWidth={2.25} />
                  </span>
                </div>
              </Link>
            </motion.article>
          ))}
        </AnimatePresence>
      </motion.div>
    </div>
  )
}
