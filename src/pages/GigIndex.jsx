import { useEffect, useState } from 'react'
import { useSelector } from 'react-redux'
import { useSearchParams } from 'react-router-dom'

import {
  loadGigs,
  setFilterBy,
  updateGig,
  removeGig,
  // addGigMsg,
} from '../store/actions/gig.actions'

import { showSuccessMsg, showErrorMsg } from '../services/event-bus.service'

import { GigList } from '../cmps/GigList'
import { Categories } from '../cmps/Categories'

import { socketService } from '../services/socket.service'


export function GigIndex() {
  const gigs = useSelector((storeState) => storeState.gigModule.gigs)
  const filterBy = useSelector((storeState) => storeState.gigModule.filterBy)
  const isLoading = useSelector((storeState) => storeState.gigModule.isLoading)
  const loggedInUser = useSelector((storeState) => storeState.userModule.user)

  const [hasLoadedOnce, setHasLoadedOnce] = useState(false)
  const [params, setParams] = useSearchParams()

  useEffect(() => {
    const { txt, tag, minPrice } = pullParams()
    if (txt || tag || minPrice) {
      setFilterBy({ txt, tag, minPrice })
    }
    
  }, [])

  useEffect(() => {
    const updateParams = cleanParams(filterBy)
    setParams(updateParams)

    loadGigs(filterBy)
      .catch(() => {})
      .finally(() => setHasLoadedOnce(true))
  }, [filterBy])

  function pullParams() {
    const txt = params.get('txt') || ''
    const tag = params.get('tag') || ''
    const minPrice = +params.get('minPrice') || 0

    return { txt, tag, minPrice }
  }

  function cleanParams(filterBy) {
    const newParams = {}
    if (filterBy.txt) newParams.txt = filterBy.txt
    if (filterBy.tag) newParams.tag = filterBy.tag
    if (filterBy.minPrice) newParams.minPrice = filterBy.minPrice

    return newParams
  }

  async function onRemoveGig(gigId) {
    try {
      await removeGig(gigId)
      showSuccessMsg('Gig removed')
    } catch (err) {
      showErrorMsg('Cannot remove gig')
    }
  }

  async function onUpdateGig(gig) {
    const price = +prompt('New price?', gig.price) || 0
    if (price === 0 || price === gig.price) return

    const fullName = prompt('New name?', gig.owner.fullName)
    const owner = { ...gig.owner, fullName }
    const gigToSave = { ...gig, price, owner }
    try {
      await updateGig(gigToSave)
      showSuccessMsg(`Gig updated`)
    } catch (err) {
      showErrorMsg('Cannot update gig')
    }
  }

  if (!hasLoadedOnce) return null
  return (
    <section className="gig-index full">
      <Categories filterBy={filterBy} />

      {/* {loggedInUser && !filterBy.tag && <UserPreviewGigs
        gigs={gigs}
        filterBy={filterBy}
        onRemoveGig={onRemoveGig}
        onUpdateGig={onUpdateGig}
        popularGigs={popularGigs}
        loggedInUser={loggedInUser}
        topRatedGigs={topRatedGigs}
      />} */}

      <GigList
        gigs={gigs}
        filterBy={filterBy}
        isLoading={isLoading}
        onRemoveGig={onRemoveGig}
        onUpdateGig={onUpdateGig}
      />
    </section>
  )
}
