import { useState } from "react"

export function Carousel({gig}){
    
    const [currentIndex, setCurrentIndex] = useState(0)
    const [likedGigs, setLikedGigs] = useState([])

    const imgs = [
        gig.imgUrls[0], 
        gig.imgUrls[1],
        gig.imgUrls[2], 
    ]

    function nextImage() {
        setCurrentIndex(prev =>
            (prev + 1) % imgs.length
        )
    }

    function prevImage() {
        setCurrentIndex(prev =>
            (prev - 1 + imgs.length) % imgs.length
        )
    }

    function onToggleLike(gigId) {
    setLikedGigs(prev =>
        prev.includes(gigId)
            ? prev.filter(id => id !== gigId)
            : [...prev, gigId]
    )
}

    return(
        <section className="carousel">

            <button style={{position:'absolute', left:0}} onClick={prevImage}>❮</button>

            
                <div
                    className="carousel-track"
                    style={{
                        transform: `translateX(-${currentIndex * 100}%)`
                    }}
                >   
                <img 
                className="like" 
                src={`/icons/heart-${likedGigs.includes(gig._id) ? 'full' : 'empty'}.png`} 
                onClick={() => onToggleLike(gig._id)}
                />
                    {imgs.map((img, idx) => (
                        <img style={{maxHeight:'250px'}} key={idx} className="gig-img" src={img} alt=""/>
                    ))}
                </div>
                

            <button style={{position:'absolute', right:0}} onClick={nextImage}>❯</button>

        </section>
    )
}

