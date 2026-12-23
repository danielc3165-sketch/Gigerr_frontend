import { useState, useEffect } from 'react'
import { useSelector } from 'react-redux'
import { NavLink } from 'react-router-dom'

import { loadGigs, updateGig, removeGig } from '../store/actions/gig.actions'
import { showSuccessMsg, showErrorMsg } from '../services/event-bus.service'
import { getRandomIntInclusive } from '../services/util.service'

export function SellerGigs() {
  const gigs = useSelector((storeState) => storeState.gigModule.gigs)
  const loggedInUser = useSelector((storeState) => storeState.userModule.user)
  const [gigFilter, setGigFilter] = useState('active')
  const [filteredGigs, setFilteredGigs] = useState()
  const [lastBtnIdx, setLastBtnIdx] = useState()
  const [lastBtnOpen, setLastBtnOpen] = useState()

  //console.log('F_G',filteredGigs)

  useEffect(() => {
    loadGigs({ isOwner: true })
  }, [])

  useEffect(() => {
    getFilteredGigs()
  }, [gigFilter, gigs])

  function getFilteredGigs() {
    var gigToSet

    gigFilter === 'active'
      ? (gigToSet = gigs.filter(
          (gig) =>
            gig.owner?._id === loggedInUser?._id && gig.status === 'active',
        ))
      : (gigToSet = gigs.filter(
          (gig) =>
            gig.owner?._id === loggedInUser?._id && gig.status === 'paused',
        ))

    setFilteredGigs(gigToSet)
  }

  function getCount(filter) {
    var gigToSet

    filter === 'active'
      ? (gigToSet = gigs.filter(
          (gig) =>
            gig.owner?._id === loggedInUser?._id && gig.status === 'active'
        ).length)
      : (gigToSet = gigs.filter(
          (gig) =>
            gig.owner?._id === loggedInUser?._id && gig.status === 'paused'
        ).length)

    return gigToSet
  }



  function updateGigStatus(gig) {
    if (gig.status === 'active') updateGig({ ...gig, status: 'paused' })
    if (gig.status === 'paused') updateGig({ ...gig, status: 'active' })
  }

  function toggleLastBtn(gigIdx) {
    setLastBtnIdx(gigIdx)
    if (lastBtnIdx === gigIdx) setLastBtnOpen(!lastBtnOpen)
    else setLastBtnOpen(true)

    //  console.log('gigIdx',gigIdx)
  }

  async function onRemoveGig(gigId) {
    try {
      await removeGig(gigId)
      showSuccessMsg('Gig removed')
    } catch (err) {
      showErrorMsg('Cannot remove gig')
    }
  }

  if (!gigs || !filteredGigs) return
  return (
    <section className="seller-gigs-container">
      <h1 className="seller-title">Gigs</h1>

      <div className="seller-btns">
        <div className="seller-btns-left">
          <button
            className={gigFilter === 'active' ? 'active' : ''}
            onClick={() => setGigFilter('active')}
          >
            ACTIVE <span className='filter-count'>{getCount('active')}</span>
          </button>
          <button
            className={gigFilter === 'paused' ? 'active' : ''}
            onClick={() => setGigFilter('paused')}
          >
            PAUSED <span className='filter-count'>{getCount('paused')}</span>
          </button>
        </div>

        <NavLink to={'/addGig'}>
          <button className="add-button">CREATE A NEW GIG</button>
        </NavLink>
      </div>

      <ul className="seller-list">
        <li className="seller-list-title">
          {gigFilter.toUpperCase() + ' '}GIGS
        </li>
        <li className="seller-li">
          <p>GIG</p>
          <p>IMPRESSIONS</p>
          <p>CLICKS</p>
          <p>ORDERS</p>
          <p>CANCELLATIONS</p>
        </li>
        {filteredGigs.map((gig, gigIdx) => {
          return (
            <li key={gig._id} className="seller-li black-color">
              <div className="seller-div">
                <img className="seller-gig-img" src={gig.imgUrls[0]} alt="" />
                <p>{gig.title}</p>
              </div>
              <p>{getRandomIntInclusive(1,100)}</p>
              <p>{getRandomIntInclusive(1,100)}</p>
              <p>{getRandomIntInclusive(1,50)}</p>

              <div className="seller-list-last-cell">
                <p>{getRandomIntInclusive(1,100)}%</p>
                <div style={{ position: 'relative' }}>
                  <button
                    className="seller-delete-button"
                    onClick={() => toggleLastBtn(gigIdx)}
                  >
                    <img src="icons/arrow-down.png" with={20} height={20} />
                  </button>

                  <div
                    style={
                      !lastBtnOpen || lastBtnIdx !== gigIdx
                        ? { display: 'none' }
                        : {}
                    }
                    className="seller-gig-option"
                  >
                    <a href={`http://localhost:5173/gig/${gig._id}`}>Preview</a>

                    <button onClick={() => updateGigStatus(gig)}>
                      {gig.status === 'active' ? 'Pause' : 'Active'}
                    </button>

                    <button onClick={() => onRemoveGig(gig._id)}>Delete</button>
                  </div>
                </div>
              </div>
            </li>
          )
        })}
      </ul>
    </section>
  )
}
