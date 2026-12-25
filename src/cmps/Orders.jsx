import { useState, useEffect } from 'react'
import { useSelector } from 'react-redux'

import { loadOrders, updateOrder } from '../store/actions/order.actions'
import { getFutureDate } from '../services/util.service'

import { removeOrder } from '../store/actions/order.actions'

export function Orders() {
  const orders = useSelector((storeState) => storeState.orderModule.orders)
  const loggedInUser = useSelector((storeState) => storeState.userModule.user)

  const [orderFilter, setOrderFilter] = useState('active')
  const [filteredOrders, setFilteredOrders] = useState([])

  useEffect(() => {
    loadOrders()
    getFilteredOrders()
  }, [orderFilter,orders])

  function getFilteredOrders() {
    var userOrders= orders.filter(
      (order) => order.seller?.id === loggedInUser?._id,)

    if (orderFilter === 'active')
      userOrders = userOrders.filter(
        (order) => order.status === 'Pending' || order.status === 'Approved',
      )
    if (orderFilter === 'delivered')
      userOrders = userOrders.filter((order) => order.status === 'Delivered')
    if (orderFilter === 'complated')
      userOrders = userOrders.filter((order) => order.status === 'Complated')
    if (orderFilter === 'deleted')
      userOrders = userOrders.filter((order) => order.status === 'Rejected')
    if (orderFilter === 'late')
      userOrders = userOrders.filter(
        (order) =>
          (order.status === 'Approved' || order.status === 'Pending') &&
          order.createdAt + 24 * 60 * 60 * 1000 * order.package?.deliveryTime <
          Date.now(),
      )
    setFilteredOrders(userOrders)
  }

  function getCaunt(filter) {
    var userOrders= orders.filter(
      (order) => order.seller?.id === loggedInUser?._id,)

    if (filter === 'active')
      userOrders = userOrders.filter(
        (order) => order.status === 'Pending' || order.status === 'Approved',
      ).length
    if (filter=== 'delivered')
      userOrders = userOrders.filter((order) => order.status === 'Delivered').length
    if (filter === 'complated')
      userOrders = userOrders.filter((order) => order.status === 'Complated').length
    if (filter === 'deleted')
      userOrders = userOrders.filter((order) => order.status === 'Rejected').length
    if (filter === 'late')
      userOrders = userOrders.filter(
        (order) =>
          (order.status === 'Approved' || order.status === 'Pending') &&
          order.createdAt + 24 * 60 * 60 * 1000 * order.package?.deliveryTime <
          Date.now(),
      ).length
    
      return userOrders
  }

  async function updateStatus(order, status) {
    try {
      const updatedOrder = {
        ...order,
        status,
      }

      await updateOrder(updatedOrder)
    } catch (err) {
      console.log('Cannot update order status', err)
    }
  }

  if (!orders || !filteredOrders) return <p>No orders to show</p>

  return (
    <section className="order-container">
      <h1 className="seller-title">Manage Orders</h1>

      <div className="seller-btns">
        <div className="seller-btns-left">
          <button
            className={orderFilter === 'active' ? 'active' : ''}
            onClick={() => setOrderFilter('active')}
          >
            ACTIVE <span className='filter-count'>{getCaunt('active')}</span>
          </button>
          <button
            className={orderFilter === 'late' ? 'active' : ''}
            onClick={() => setOrderFilter('late')}
          >
            LATE <span className='filter-count'>{getCaunt('late')}</span>
          </button>
          <button
            className={orderFilter === 'delivered' ? 'active' : ''}
            onClick={() => setOrderFilter('delivered')}
          >
            DELIVERED <span className='filter-count'>{getCaunt('delivered')}</span>
          </button>
          <button
            className={orderFilter === 'complated' ? 'active' : ''}
            onClick={() => setOrderFilter('complated')}
          >
            COMPLATED <span className='filter-count'>{getCaunt('complated')}</span>
          </button>
          <button
            className={orderFilter === 'deleted' ? 'active' : ''}
            onClick={() => setOrderFilter('deleted')}
          >
            CANCELED <span className='filter-count'>{getCaunt('deleted')}</span>
          </button>
        </div>
      </div>

      <ul className="seller-list">
        <li className="seller-list-title">
          {orderFilter.toUpperCase() + ' '}ORDERS
        </li>
        <li className="seller-li order-li">
          <p>CLINT NAME</p>
          <p>GIG</p>
          <p>DUE DATE</p>
          <p>TOTAL</p>
          <p>STATUS</p>
          <p>ACTION</p>
        </li>

        {filteredOrders
          .filter((order) => order.seller?.id === loggedInUser?._id)
          .map((order) => {
            const seller_url =
              order.seller?.imgUrl ||
              'https://res.cloudinary.com/z6rg2bwn/image/upload/v1794993705/be04c8e5-2fee-4bfb-ad1a-8c2a969a1ffc.webp'
            return (
              <li key={order._id} className="order-li">
                <div className="clint-name-div">
                  <img className="order-user-img" src={seller_url} />

                  <p>{order.buyer?.fullName}</p>
                </div>

                <p>{order.gig?.name}</p>
                <p>
                  {getFutureDate(order.createdAt, order.package?.deliveryTime)}
                </p>

                <p className="order-price">
                  <img
                    className="order-shekel"
                    src="icons/shekel-icon.png"
                    alt=""
                  />
                  {order.totalPrice}
                </p>

                <p
                  className={
                    order?.status === 'Complated'
                      ? 'order-status green-status'
                      : 'order-status'
                  }
                >
                  {order?.status}
                </p>

                {order.status === 'Pending' && (
                  <div className="order-list-btns-div">
                    <button
                      className="approve-btn"
                      onClick={() => updateStatus(order, 'Approved')}
                    >
                      Approve
                    </button>

                    <button
                      className="reject-btn"
                      onClick={() => updateStatus(order, 'Rejected')}
                    >
                      Reject
                    </button>
                  </div>
                )}

                {(order.status === 'Complated' || order.status === 'Rejected') && (
                  <div className="order-list-btns-div">
                    <button
                      className="approve-btn"
                      onClick={() => removeOrder(order._id)}
                    >
                      Delete
                    </button>
                  </div>
                )}

                {order.status === 'Approved' && (
                  <div className="order-list-btns-div">
                    <button
                      className="approve-btn"
                      onClick={() => updateStatus(order, 'Delivered')}
                    >
                      Delivered
                    </button>
                  </div>
                )}

                {order.status === 'Delivered' && (
                  <div className="order-list-btns-div">
                    <button
                      className="approve-btn"
                      onClick={() => updateStatus(order, 'Complated')}
                    >
                      Complated
                    </button>
                  </div>
                )}
              </li>
            )
          })}
      </ul>
    </section>
  )
}
