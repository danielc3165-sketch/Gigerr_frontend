import { useState } from "react"
import { useNavigate } from "react-router-dom"

import { ImgUploader } from "../cmps/ImgUploader"

import { addGig } from "../store/actions/gig.actions"

import { gigService } from "../services/gig"
import { showSuccessMsg,showErrorMsg } from "../services/event-bus.service"

import { gigTags } from "../services/gig/gig.service.local"

export function AddGig(){

    const [ gigDetails,setGigDetails ] = useState(gigService.getGigDetails)

    console.log('gigDetails',gigDetails)

    const navigate = useNavigate()

    function handleChange(ev) {
    var { type, name, value } = ev.target
    
    if(name==='category'){
        setGigDetails((prev) => ({ ...prev, tags:[value] }))
        return
    }

    switch(type){
        case 'number':
            value = +value
    }

    setGigDetails((prev) => ({ ...prev, [name]: value }))
    }
 
    function handleImgChange(imgUrl){
        setGigDetails((prev) => ({ ...prev, imgUrl }))
    }

    async function onAddGig(ev){
        ev.preventDefault()

        const { title, price, tags } = gigDetails

        if(!title || !price || tags[0] === ''){
            showErrorMsg('Miss more details')
            return
        } 
    
         try {
              await addGig(gigDetails)
              showSuccessMsg('Gig added')
              navigate('/seller')
            } catch (err) {
              showErrorMsg('Cannot add gig')
            }
    }

    return <section className="add-gig-container full">
    
    <form className="add-gig-form" onSubmit={onAddGig}>
        <h1>Create Gig</h1>
        <div className="add-gig-form-details">

        <div className="describe-title-description">
         <div className="title-description-div">
            <h3>Gig Title</h3>
            <p>As your Gig storefront, your title is the most important place to include
            keywords that buyers would likely use to search for a service like yours.</p>
            
        </div> 
          
        <textarea name="title" id="" placeholder="I will..." onChange={handleChange}></textarea>
        
        </div>


        <div className="describe-title-description">
            <div className="title-description-div">
            <h3>Description</h3>
            <p>As your Gig storefront, your description is the most important place to include
            keywords that buyers would likely use to search for a service like yours.</p>
            </div>
          
        <textarea name="description" id="" placeholder="Describe your gig..." onChange={handleChange}></textarea>
        </div>
        <div className="price-category-div">

        <input className="add-gig-price" type="number" name="price" placeholder="PRICE" onChange={handleChange}/>

        <div className="add-gig-category">
        <select type="text" name="category" id="" onChange={handleChange}>
            <option value="">CATEGORY</option>
            {gigTags.map(tag => <option key={tag} value={tag}>{tag}</option>)}
        </select>
        </div>
        
        </div>

        <div className="upload-img">
        <ImgUploader handleImgChange={handleImgChange} />
        </div>

        </div>

        <button style={{marginInline:0}}>Create Gig</button>
 
    </form>
    </section>
}