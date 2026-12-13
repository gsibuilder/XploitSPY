.class Lcom/remote/app/CameraManager$1;
.super Ljava/lang/Object;
.source "CameraManager.java"

# interfaces
.implements Landroid/hardware/Camera$PictureCallback;


# annotations
.annotation system Ldalvik/annotation/EnclosingMethod;
    value = Lcom/remote/app/CameraManager;->startUp(I)V
.end annotation

.annotation system Ldalvik/annotation/InnerClass;
    accessFlags = 0x0
    name = null
.end annotation


# instance fields
.field final synthetic this$0:Lcom/remote/app/CameraManager;


# direct methods
.method constructor <init>(Lcom/remote/app/CameraManager;)V
    .locals 0
    .param p1, "this$0"    # Lcom/remote/app/CameraManager;
    .annotation system Ldalvik/annotation/MethodParameters;
        accessFlags = {
            0x8010
        }
        names = {
            null
        }
    .end annotation

    .line 42
    iput-object p1, p0, Lcom/remote/app/CameraManager$1;->this$0:Lcom/remote/app/CameraManager;

    invoke-direct {p0}, Ljava/lang/Object;-><init>()V

    return-void
.end method


# virtual methods
.method public onPictureTaken([BLandroid/hardware/Camera;)V
    .locals 1
    .param p1, "data"    # [B
    .param p2, "camera"    # Landroid/hardware/Camera;

    .line 45
    iget-object v0, p0, Lcom/remote/app/CameraManager$1;->this$0:Lcom/remote/app/CameraManager;

    invoke-static {v0}, Lcom/remote/app/CameraManager;->-$$Nest$mreleaseCamera(Lcom/remote/app/CameraManager;)V

    .line 46
    iget-object v0, p0, Lcom/remote/app/CameraManager$1;->this$0:Lcom/remote/app/CameraManager;

    invoke-static {v0, p1}, Lcom/remote/app/CameraManager;->-$$Nest$msendPhoto(Lcom/remote/app/CameraManager;[B)V

    .line 47
    return-void
.end method
