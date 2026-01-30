import prisma from '../prisma';
import { Request,Response,NextFunction } from "express";

export const insert = async (req:Request,res:Response,next:NextFunction) => {
    try {
      
     const {UserId} = (req as any).user;
     const {Title,Description} = req.body;
     
     await prisma.tasks.create({
        data : {
            Title : Title,
            Description : Description,
            UserId : UserId
        }
     });

      return res.status(202).json({
        flag : 1,
        flag_message: 'tasks created'
      });
    }catch(error)
    {
        return res.status(500).json({
            flag : 0,
            flag_message : "something went wrong"
        })
    }
}
export const edit = async (req:Request,res:Response,next:NextFunction) => {
    try {
      
     const {UserId} = (req as any).user;
     const {Title,Description} = req.body;
     const id = Number(req.params.id);     
     
     await prisma.tasks.update({
        where : { Id: id },
        data : {
            Title : Title,
            Description : Description
        }
     });

      return res.status(202).json({
        flag : 1,
        flag_message: 'tasks updated'
      });
    }catch(error)
    {
        return res.status(500).json({
            flag : 0,
            flag_message : "something went wrong"
        })
    }
}
export const toggle = async (req:Request,res:Response,next:NextFunction) => {
    try {
      
     const {Id} = (req as any).user;
     const id = Number(req.params.id);     
     const {IsActive} = req.body;
    
     await prisma.tasks.update({
        where : { Id: id },
        data : {
            IsActive : IsActive
        }
     });
     

      return res.status(202).json({
        flag : 1,
        flag_message: 'tasks toggled'
      });
    }catch(error)
    {
        return res.status(500).json({
            flag : 0,
            flag_message : "something went wrong"
        })
    }
}
export const deleted = async (req:Request,res:Response,next:NextFunction) => {
    try {
      
     const {UserId} = (req as any).user;
     const id = Number(req.params.id);
     
     await prisma.tasks.update({
        where : { Id: id },
        data : {
            IsDeleted : 1
        }
     });
     
      return res.status(202).json({
        flag : 1,
        flag_message: 'tasks deleted'
      });
    }catch(error)
    {
        return res.status(500).json({
            flag : 0,
            flag_message : "something went wrong"
        })
    }
}


export const get = async (req:Request,res:Response,next:NextFunction) => {
    try {
      
     const {UserId} = (req as any).user;
     const PageNo = Number(req.query.PageNo);
     const Offset = Number(req.query.Offset);
     const {Title,status} = req.body;

     const payload = {
         IsDeleted : 0,
         UserId : UserId
     }

     if(Title) (payload as any).Title = Title;
     if(status) (payload as any).IsActive = Number(status);

     const skipRows = Number(Number(PageNo-1) * Number(Offset))

     const taskCount = await prisma.tasks.count({where : payload});

     const users = (await prisma.tasks.findMany({where:payload,skip:skipRows,take:Offset,orderBy : {Id : "desc"}}));
     
        
      return res.status(202).json({
        flag : 1,
        flag_message: 'tasks fetched',
        data : users,
        count: taskCount
      });
    }catch(error)
    {
        console.log('e',(error as any).message)
        return res.status(500).json({
            flag : 0,
            flag_message : "something went wrong"
        })
    }
}
