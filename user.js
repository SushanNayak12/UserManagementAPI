const express=require('express')
const app=express()
const fs=require('fs').promises
const path=require('path')
const port=6000
app.use(express.json())
const filePath=path.join(__dirname,"data","data.json")

//Read the file
const readUsers = async () => {
    const data = await fs.readFile(filePath, 'utf-8')
    return JSON.parse(data)
}

//Write the file
const writeUsers = async (users) => {
    await fs.writeFile(filePath, JSON.stringify(users, null, 2))
}

//Home Page
//localhost:6000/
app.get('/',(req,res)=>{
    res.json('Welcome to Home Page')
})

//Get All Users
//localhost:6000/users
app.get('/users',async(req,res)=>{
    try{
    let users=await readUsers()
    res.status(200).json(users)
    }
    catch(err){
    res.status(404).json({
        error:"Cannot extract all users"
    })
    }
})

//Get User By Id
//localhost:6000/users/2
app.get('/users/:id',async(req,res)=>{
    try{
        let users=await readUsers()
        let user=users.find(ele=>ele.id===Number(req.params.id))
        if(!user){
            return res.status(404).json({
                error:"Invalid user id"
            })
        }
        res.status(200).json(user)
    }
    catch(err){
        res.status(404).json({
            error:"Invalid user id"
        })
    }
})

//Get User by name and role
////localhost:6000/user?name=Ram&role=admin
app.get('/user',async(req,res)=>{
    try {
        let users=await readUsers()
        let role=req.query.role
        let name=req.query.name
        if(role){
            let user=users.filter(ele=>ele.role.toLowerCase()===role.toLowerCase())
            return res.status(200).json(user)
        }
        if(name){
            let user=users.filter(ele=>ele.name.toLowerCase()===name.toLowerCase())
            return res.status(200).json(user)
        }
    } catch (err) {
        res.status(404).json({
            error:"Failed to fetch users"
        })
    }
})

//Get user by age
//localhost:6000/userage?minage=20&maxage=30
app.get('/userage', async (req, res) => {
    try {
        let users = await readUsers()
        let { minage, maxage } = req.query
        if (minage) {
            users=users.filter(ele=>ele.age>=Number(minage)
            )
        }
        if (maxage) {
            users=users.filter(ele=>ele.age<=Number(maxage)
            )
        }
        res.status(200).json(users)
    } 
    catch(err){
        console.error(err)
        res.status(404).json({
            error: "Failed to fetch users"
        })
    }
})

//POST
//localhost:6000/users
app.post('/users',async(req,res)=>{
    try{
        let users=await readUsers()
        const {name,age,email,role}=req.body
        if(!name||!age||!email||!role){
            return res.status(404).json({
                error:"Fill all user details"
            })
        }
        const newUser={
        id: users.length ? users[users.length - 1].id + 1 : 1,
        name,
        age,
        email,
        role,
        CurrentTime:new Date().toISOString()
        }
        users.push(newUser)
        await writeUsers(users)
        res.json(newUser)
    }
    catch(err){
        res.status(404).json({
            error:"Invalid user id"
        })
    }
})
//PATCH 
//localhost:6000/users/3
app.patch('/users/:id',async(req,res)=>{
    try{
        let users=await readUsers()
        let user=users.find(ele=>ele.id===Number(req.params.id))
        if(!user){
            return res.status(404).json({
                error:"Invalid user id"
            })
        }
        if(req.body.name)user.name=req.body.name
        if(req.body.age)user.age=req.body.age
        if(req.body.email)user.email=req.body.email
        if(req.body.role)user.role=req.body.role
        await writeUsers(users)
        res.status(200).json(user)
    }
    catch(err){
        res.status(404).json({
            error:"Invalid user id"
        })
    }
})

//Delete
//localhost:6000/users/3
app.delete('/users/:id',async(req,res)=>{
    try {
        let users=await readUsers()
        let index=users.findIndex(ele=>ele.id===Number(req.params.id))
        if(index===-1){
            return res.json({
                error:"Invalid user id"
            })
        }
        users.splice(index,1)
        await writeUsers(users)
        res.status(200).json({
            message:"User deleted succesfully"
        })
    } catch (err) {
        res.status(404).json({
            error:"Failed to delete"
        })
    }
})

app.listen(port,()=>{
    console.log("Server started")
})