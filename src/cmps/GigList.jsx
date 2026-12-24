import { FilterByCategory } from './FilterByCategory'
import { GigPreview } from './GigPreview'

import { setFilterBy } from '../store/actions/gig.actions'

export function GigList({
  gigs,
  onRemoveGig,
  onUpdateGig,
  filterBy,
  isLoading,
}) {
  function shouldShowActionBtns(gig) {
    // const user = userService.getLoggedinUser()

    // if (!user) return false
    // if (user.isAdmin) return true
    // return gig.owner?._id === user._id
    return true
  }

  return (
    <section className='gig-list-container'>
      <h1>{filterBy.tag}</h1>

      <FilterByCategory filterBy={filterBy} setFilterBy={setFilterBy} />

      {!isLoading && (
        <ul className="gig-list">
          {gigs.map((gig) => (
            <li key={gig._id}>
              <GigPreview
                gig={gig}
                onUpdateGig={onUpdateGig}
                onRemoveGig={onRemoveGig}
                shouldShowActionBtns={shouldShowActionBtns}
              />
            </li>
          ))}
        </ul>
      )}
    </section>
  )
}
