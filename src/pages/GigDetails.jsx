import { useEffect, useRef, useState } from 'react'
import { useParams } from 'react-router-dom'
import { useSelector } from 'react-redux'

import { showSuccessMsg, showErrorMsg } from '../services/event-bus.service'
import { socketService } from '../services/socket.service.js'

import { loadGig } from '../store/actions/gig.actions'
import { addOrder } from '../store/actions/order.actions'

import { Rating } from '../cmps/Rating.jsx'
import { ImageGallery } from '../cmps/ImageGallery.jsx'
import { GigPackages } from '../cmps/GigPackages.jsx'
import { GigOrder } from '../cmps/GigOrder.jsx'
import { AuthModal } from '../cmps/AuthModal'
import { getRandomIntInclusive } from '../services/util.service.js'
import { SellerAbout } from '../cmps/SellerAbout.jsx'
import { Breadcrumbs } from '../cmps/Breadcrumbs.jsx'

export function GigDetails() {
  const { gigId } = useParams()
  const gig = useSelector((storeState) => storeState.gigModule.gig)
  const loggedInUser = useSelector((storeState) => storeState.userModule.user)

  const reviewCount = getRandomIntInclusive(300, 10000)

  const owner = {
    ...gig?.owner,
    imgUrl:
      'https://res.cloudinary.com/cdttbpyf/image/upload/ar_1:1,c_crop,g_auto:face,w_300/r_max/co_rgb:68D2E7,e_outline:outer:15/12-illustration.webp',
    isAgency: true,
    employees: 13,
    memberSince: 'Jan 2022',
    about: `As a Fiverr Top Rated and Vetted Pro software agency, ${gig?.owner?.fullName} builds custom web and mobile applications for startups and businesses worldwide. Our expertise includes SaaS platforms, MVPs, CRM and ERP systems, AI agents, automation, API integrations and Odoo solutions. Our in house developers, tech leads, project managers and QA specialists handle planning through launch, with free project scoping, weekly demos and ongoing support. Message us your requirements to discuss your project and get a clear, honest estimate.`,
    clients: [
      { name: 'GSK', field: 'Pharmaceutical', imgUrl: '/img/GSK.webp' },
      {
        name: 'Vercel',
        field: 'Software Development',
        imgUrl: '/img/versel.webp',
      },
    ],
    vettedFor: ['Mobile App Development', 'Software Development'],
    lastDelivery: gig?.lastDelivery,
    loc: gig?.loc,
    avgResponseTime: gig?.avgResponseTime,
  }
  const [isOrderOpen, setIsOrderOpen] = useState(false)
  const [selectedPackage, setSelectedPackage] = useState({})
  const [authMode, setAuthMode] = useState(null)
  const [isSubmitting, setIsSubmitting] = useState(false)
  const isSubmittingRef = useRef(false)

  useEffect(() => {
    loadGig(gigId)
  }, [gigId])

  function onClose() {
    setIsOrderOpen(false)
  }

  async function handleOrderContinue(order) {
    if (isSubmittingRef.current) return

    isSubmittingRef.current = true

    setIsSubmitting(true)

    const newOrder = {
      seller: { id: gig.owner._id, fullName: gig.owner.fullName },
      buyer: { id: loggedInUser._id, fullName: loggedInUser.fullName },
      package: {
        type: order.type,
        title: order.title,
        price: order.price,
        deliveryTime: order.deliveryTime,
        revisions: order.revisions,
      },
      gig: {
        _id: gig._id,
        name: gig.title,
        imgUrl: gig.imgUrls[0],
        price: gig.price,
      },
      quantity: order.quantity,
      totalPrice: order.price * order.quantity,
      status: 'Pending',
      createdAt: Date.now(),
    }

    try {
      const orderToSend = await addOrder(newOrder)
      //console.log('O_S', orderToSend)
      showSuccessMsg('Order created successfully')
      socketService.setup()
      socketService.emit('send-order', orderToSend)
      onClose()
    } catch (err) {
      const errorMsg =
        err.response?.data?.err || err.response?.data || 'Cannot create order'
      showErrorMsg(errorMsg)
    } finally {
      isSubmittingRef.current = false
      setIsSubmitting(false)
    }
  }

  function handlePackageContinue() {
    if (!loggedInUser) {
      setAuthMode('login')
      return
    } else setAuthMode()

    setIsOrderOpen(true)
  }

  return (
    <section className="gig-details">
      <article className="details-main">
        <Breadcrumbs tags={gig?.tags} />
        <h1 className="gig-title">{gig && gig.title}</h1>
        <div className="seller-overview">
          <img
            className="details-avatar"
            src={gig?.owner?.imgUrl || loggedInUser?.imgUrl}
            alt="avatar image"
          />
          <div className="owner-info">
            <p>{gig?.owner?.fullName}</p>
            <div className="owner-rating">
              <Rating rating={gig?.owner?.rate} />
              <span className="rating-count">{gig?.owner?.rate}</span>
              <span className="reviews-count">
                {`(${reviewCount} reviews)`}{' '}
              </span>
            </div>
          </div>
        </div>
        <div className="loyalty">
          <p>Among my clients</p>
        </div>
        <div className="gig-gallery">
          <ImageGallery images={gig?.imgUrls} />
        </div>
        {gig?.about && (
          <div className="gig-about">
            <h3>About this gig</h3>
            <p>{gig.about}</p>
          </div>
        )}

        <SellerAbout owner={owner} reviewsCount={reviewCount} />
      </article>
      <article className="details-sidebar">
        <div className="gig-actions">
          <button className="like-btn">
            <img src="/icons/heart-full.svg" alt="like icon" />
          </button>

          <button className="like-count">1,069</button>

          <button className="action-btn">
            <img src="/icons/share-icon.svg" alt="Share" />
          </button>

          <button className="action-btn">
            <img src="/icons/report-icon.svg" className="more-icon" />
          </button>
        </div>
        <GigPackages
          packages={gig?.packages}
          setIsOrderOpen={handlePackageContinue}
          onSetSelectedPackage={setSelectedPackage}
        />
      </article>
      <GigOrder
        isOpen={isOrderOpen}
        onClose={onClose}
        isSubmitting={isSubmitting}
        onContinue={handleOrderContinue}
        gigPackage={selectedPackage}
        extraFast
      />

      <AuthModal mode={authMode} onClose={() => setAuthMode(null)} />
    </section>
  )
}
