import bcrypt from "bcrypt"
// Receive user details and create user. 
export const createUser = async (req, res) => {
    try {
        const email = req.body.email
        const password = req.body.password
        const hashedPassword = await bcrypt.hash(password, 12)

        console.log("email: ", email)
        console.log("hashedPassword: ", hashedPassword)
    } catch(err) {
        console.error("Error creating user: ", err)
    }
}

export const loginUser = async (req, res) => {
    try {
        const email = req.body.email
        const password = req.body.password
        
        console.log("email: ", email)
        console.log("password: ", password)
    } catch(err) {
        console.error(err)
    }
}